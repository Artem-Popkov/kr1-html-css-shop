package main

import (
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"log"
	"math"
	"net/http"
	"sort"
	"strings"
	"time"
)

// House coordinates derived from © OpenStreetMap contributors (ODbL).
//
//go:embed houses.json
var addressData []byte

type house struct {
	City, Street, House string
	Lat, Lon            float64
}
type office struct {
	City, Method, Address, Code string
	Lat, Lon                    float64
}
type nearby struct {
	Address string  `json:"address"`
	Code    string  `json:"code"`
	Lat     float64 `json:"lat"`
	Lon     float64 `json:"lon"`
	Meters  int     `json:"meters"`
}

var directory = []office{
	{"Москва", "post", "Отделение 119571", "119571", 55.6570185, 37.4854884},
	{"Новозыбков", "post", "ул. Коммунистическая, 50", "243020", 52.533846, 31.927516},
	{"Москва", "post", "Багратионовский проезд, 1, стр. 1", "121087", 55.745349, 37.511911},
	{"Москва", "post", "ул. Кастанаевская, 25, к. 1", "121108", 55.736012, 37.483175},
}

func addressKey(s string) string {
	s = strings.NewReplacer("ё", "е", ",", " ", ".", " ", "корпус", "к", "строение", "с").Replace(strings.ToLower(s))
	var parts []string
	for _, word := range strings.Fields(s) {
		switch word {
		case "улица", "ул", "дом", "д":
			continue
		}
		parts = append(parts, word)
	}
	return strings.Join(parts, "")
}
func pickupSearch(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	city, key, method := cityKey(q.Get("city")), addressKey(q.Get("address")), q.Get("method")
	if city == "" || key == "" || (method != "post" && method != "cdek") {
		http.Error(w, "Укажите службу, город, улицу и дом", 400)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 15*time.Second)
	defer cancel()
	resolved, origin, points, err := nationalPickup(ctx, q.Get("city"), q.Get("address"), method)
	if err == nil {
		points = withLocalOffices(points, house{City: q.Get("city"), Lat: origin[1], Lon: origin[0]}, method)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{"origin": origin, "house": resolved, "points": points})
		return
	}
	h, ok := houses[city+"|"+key]
	if !ok {
		if errors.Is(err, errUnknownHouse) {
			http.Error(w, "Уточните населённый пункт, улицу, дом и корпус. Поиск не смог подтвердить адрес.", 404)
		} else {
			http.Error(w, "Адресный сервис временно недоступен. Попробуйте снова или укажите пункт вручную.", 503)
		}
		return
	}
	points = withLocalOffices(nil, h, method)
	log.Printf("GET /api/pickup-points | %s | %s | найдено %d", h.City, method, len(points))
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"house": h.City + ", " + h.Street + ", " + h.House, "origin": [2]float64{h.Lon, h.Lat}, "offline": true, "points": points})
}

// Active Russian pickup offices with parcel handout, from integration.cdek.ru/pvzlist/v1/json.
//
//go:embed cdek-offices.json
var cdekData []byte
var cdekOffices []office

var houses = map[string]house{}

func init() {
	if err := json.Unmarshal(cdekData, &cdekOffices); err != nil {
		panic(err)
	}
	for _, office := range cdekOffices {
		city, _, _ := strings.Cut(office.Address, ",")
		city = strings.TrimSpace(city)
		if key := cityKey(city); key != "" {
			localCities[key] = city
		}
	}
	var rows []house
	if err := json.Unmarshal(addressData, &rows); err != nil {
		panic(err)
	}
	for _, h := range rows {
		localCities[cityKey(h.City)] = h.City
		houses[cityKey(h.City)+"|"+addressKey(h.Street+" "+h.House)] = h
	}
}

func withLocalOffices(points []nearby, h house, method string) []nearby {
	if points == nil {
		points = []nearby{}
	}
	offices := directory
	if method == "cdek" {
		offices = cdekOffices
	}
	for _, o := range offices {
		if method != "cdek" && (!strings.EqualFold(o.City, strings.TrimSpace(h.City)) || o.Method != method) {
			continue
		}
		if math.Abs(o.Lat-h.Lat) > 0.46 {
			continue
		}
		duplicate := false
		for _, p := range points {
			if method == "cdek" {
				break
			}
			if math.Abs(p.Lat-o.Lat) < 0.0002 && math.Abs(p.Lon-o.Lon) < 0.0002 {
				duplicate = true
				break
			}
		}
		if duplicate {
			continue
		}
		const rad = math.Pi / 180
		a := math.Pow(math.Sin((o.Lat-h.Lat)*rad/2), 2) + math.Cos(h.Lat*rad)*math.Cos(o.Lat*rad)*math.Pow(math.Sin((o.Lon-h.Lon)*rad/2), 2)
		meters := int(math.Round(12742000 * math.Asin(math.Sqrt(a))))
		if meters > 50000 {
			continue
		}
		points = append(points, nearby{Address: o.Address, Code: o.Code, Meters: meters, Lat: o.Lat, Lon: o.Lon})
	}
	sort.Slice(points, func(i, j int) bool { return points[i].Meters < points[j].Meters })
	if len(points) > 3 {
		points = points[:3]
	}
	return points
}
