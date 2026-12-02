package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"net/url"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

var errUnknownHouse = errors.New("unknown house")
var postalIndex = regexp.MustCompile(`\b[0-9]{6}\b`)

type mapFeature struct {
	Properties struct {
		Countrycode, City, Town, Village, Locality, District, State, Street, Housenumber, Name, Postcode, Type string
		OSMKey                                                                                                 string `json:"osm_key"`
		OSMValue                                                                                               string `json:"osm_value"`
	}
	Geometry struct{ Coordinates []float64 }
}

// Keep successful lookups in memory for repeat searches and carrier changes.
var geoCache = struct {
	sync.Mutex
	entries map[string]cachedFeatures
}{entries: make(map[string]cachedFeatures)}

type cachedFeatures struct {
	features []mapFeature
	expires  time.Time
}

func photon(ctx context.Context, path string, params url.Values) ([]mapFeature, error) {
	key := path + "?" + params.Encode()
	geoCache.Lock()
	entry, ok := geoCache.entries[key]
	geoCache.Unlock()
	if ok && time.Now().Before(entry.expires) {
		return entry.features, nil
	}
	ctx, cancel := context.WithTimeout(ctx, 4*time.Second)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, "GET", "https://photon.komoot.io/"+key, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", "PoraZaYolkoy/1.0 (pickup search)")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return nil, fmt.Errorf("geocoder status %d", res.StatusCode)
	}
	var collection struct{ Features []mapFeature }
	err = json.NewDecoder(res.Body).Decode(&collection)
	if err == nil && len(collection.Features) > 0 {
		geoCache.Lock()
		if len(geoCache.entries) >= 512 {
			for k, v := range geoCache.entries {
				if time.Now().After(v.expires) {
					delete(geoCache.entries, k)
				}
			}
			if len(geoCache.entries) >= 512 {
				for k := range geoCache.entries {
					delete(geoCache.entries, k)
					break
				}
			}
		}
		geoCache.entries[key] = cachedFeatures{collection.Features, time.Now().Add(time.Hour)}
		geoCache.Unlock()
	}
	return collection.Features, err
}

func nationalPickup(ctx context.Context, city, street, method string) (string, [2]float64, []nearby, error) {
	streetQuery, number := splitAddress(street)
	if number == "" {
		return "", [2]float64{}, nil, errUnknownHouse
	}
	candidates, err := searchHouses(ctx, city, streetQuery, number)
	if err != nil {
		return "", [2]float64{}, nil, err
	}
	for _, f := range candidates {
		p := f.Properties
		if !f.inCity(city) || p.Countrycode != "RU" || p.Street == "" || !streetMatches(streetQuery, p.Street, false) || addressKey(p.Housenumber) != addressKey(number) || len(f.Geometry.Coordinates) != 2 {
			continue
		}
		lon, lat := f.Geometry.Coordinates[0], f.Geometry.Coordinates[1]
		if method == "cdek" {
			return city + ", " + p.Street + ", " + p.Housenumber, [2]float64{lon, lat}, nil, nil
		}
		params := url.Values{"lat": {strconv.FormatFloat(lat, 'f', 6, 64)}, "lon": {strconv.FormatFloat(lon, 'f', 6, 64)}, "radius": {"50"}, "limit": {"50"}, "osm_tag": {"amenity:post_office"}}
		offices, err := photon(ctx, "reverse", params)
		if err != nil {
			return "", [2]float64{}, nil, err
		}
		points := []nearby{}
		seen := map[string]bool{}
		for _, o := range offices {
			b := o.Properties
			if b.Countrycode != "RU" || len(o.Geometry.Coordinates) != 2 {
				continue
			}
			name := strings.ToLower(b.Name)
			code := postalIndex.FindString(name)
			if code == "" && !strings.Contains(name, "почта россии") {
				continue
			}
			place := b.City
			if place == "" {
				place = b.Locality
			}
			line := strings.TrimSpace(b.Street + " " + b.Housenumber)
			if b.Housenumber == "" {
				if code == "" {
					continue
				}
				line = "Отделение " + code
			}
			if place != "" {
				line = place + ", " + line
			}
			if seen[line+code] {
				continue
			}
			seen[line+code] = true
			const rad = math.Pi / 180
			dx, dy := o.Geometry.Coordinates[0]-lon, o.Geometry.Coordinates[1]-lat
			a := math.Pow(math.Sin(dy*rad/2), 2) + math.Cos(lat*rad)*math.Cos(o.Geometry.Coordinates[1]*rad)*math.Pow(math.Sin(dx*rad/2), 2)
			points = append(points, nearby{Address: line, Code: code, Meters: int(math.Round(12742000 * math.Asin(math.Sqrt(a)))), Lat: o.Geometry.Coordinates[1], Lon: o.Geometry.Coordinates[0]})
		}
		sort.Slice(points, func(i, j int) bool { return points[i].Meters < points[j].Meters })
		if len(points) > 3 {
			points = points[:3]
		}
		return city + ", " + p.Street + ", " + p.Housenumber, [2]float64{lon, lat}, points, nil
	}
	return "", [2]float64{}, nil, errUnknownHouse
}

func (f mapFeature) inCity(city string) bool {
	p := f.Properties
	key := cityKey(city)
	for _, place := range []string{p.City, p.Town, p.Village, p.Locality, p.District, p.State} {
		if key != "" && cityKey(place) == key {
			return true
		}
	}
	return false
}
