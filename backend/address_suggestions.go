package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"regexp"
	"sort"
	"strings"
	"time"
	"unicode"
)

var addressParts = regexp.MustCompile(`(?i)^(.+?)[ ,]+(?:(?:дом|д\.?)\s*)?([0-9]+[а-яa-z]?(?:\s*[/]\s*[0-9а-яa-z]+)?(?:\s*(?:к(?:орп(?:ус)?)?|с(?:тр(?:оение)?)?)\.?\s*[0-9]+[а-яa-z]?)*)$`)

func splitAddress(input string) (street, number string) {
	input = strings.TrimSpace(input)
	parts := addressParts.FindStringSubmatch(input)
	if parts == nil {
		return input, ""
	}
	return strings.TrimRight(parts[1], ", "), parts[2]
}

var streetKinds = map[string]string{
	"улица": "улица", "ул": "улица",
	"проспект": "проспект", "просп": "проспект", "пр-кт": "проспект", "пр-т": "проспект",
	"переулок": "переулок", "пер": "переулок",
	"проезд": "проезд", "пр-д": "проезд",
	"шоссе": "шоссе", "ш": "шоссе",
	"набережная": "набережная", "наб": "набережная",
	"площадь": "площадь", "пл": "площадь",
	"бульвар": "бульвар", "бул": "бульвар", "б-р": "бульвар",
	"тракт": "тракт", "тупик": "тупик", "линия": "линия",
}

func streetParts(street string) (string, []string) {
	normalized := strings.ReplaceAll(strings.ToLower(street), "ё", "е")
	words := strings.FieldsFunc(normalized, func(r rune) bool {
		return !unicode.IsLetter(r) && !unicode.IsDigit(r) && r != '-'
	})
	for _, index := range []int{0, len(words) - 1} {
		if len(words) == 0 {
			break
		}
		if kind, ok := streetKinds[words[index]]; ok {
			return kind, append(words[:index], words[index+1:]...)
		}
	}
	return "", words
}

func streetMatches(query, street string, prefix bool) bool {
	queryKind, queryWords := streetParts(query)
	kind, words := streetParts(street)
	if queryKind != "" && queryKind != kind {
		return false
	}
	if !prefix {
		return strings.Join(queryWords, " ") == strings.Join(words, " ")
	}
	// Match complete words in order, allowing the last word to be unfinished.
	for start := 0; start+len(queryWords) <= len(words); start++ {
		matched := true
		for i, word := range queryWords {
			candidate := words[start+i]
			if candidate != word && (i != len(queryWords)-1 || !strings.HasPrefix(candidate, word)) {
				matched = false
				break
			}
		}
		if matched {
			return true
		}
	}
	return false
}

func searchHouses(ctx context.Context, city, street, number string) ([]mapFeature, error) {
	return photon(ctx, "structured", url.Values{
		"city": {city}, "street": {street}, "housenumber": {number},
		"countrycode": {"RU"}, "layer": {"house"}, "limit": {"35"},
	})
}

func suggestAddress(w http.ResponseWriter, r *http.Request) {
	city := strings.TrimSpace(r.URL.Query().Get("city"))
	query := strings.TrimSpace(r.URL.Query().Get("q"))
	if city == "" || len([]rune(query)) < 3 || len(query) > 500 || len(city) > 300 {
		http.Error(w, "Уточните адрес", http.StatusBadRequest)
		return
	}

	streetQuery, number := splitAddress(query)
	numberKey := addressKey(number)
	options := []house{}
	seen := map[string]bool{}
	add := func(street, houseNumber string) {
		kind, words := streetParts(street)
		key := kind + "|" + strings.Join(words, " ") + "|" + addressKey(houseNumber)
		if street == "" || seen[key] || !streetMatches(streetQuery, street, true) ||
			(numberKey != "" && !strings.HasPrefix(addressKey(houseNumber), numberKey)) {
			return
		}
		seen[key] = true
		options = append(options, house{Street: street, House: houseNumber})
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()
	kind, words := streetParts(streetQuery)
	streetOnly := kind != "" && len(words) <= 1 && len([]rune(strings.Join(words, ""))) <= 2
	var features []mapFeature
	var err error
	if number != "" {
		features, err = searchHouses(ctx, city, streetQuery, number)
	} else {
		layers := []string{"street", "house"}
		if streetOnly {
			layers = []string{"street"}
		}
		features, err = photon(ctx, "api/", url.Values{
			"q": {city + ", " + streetQuery}, "countrycode": {"RU"}, "layer": layers, "limit": {"50"},
		})
	}

	for _, f := range features {
		p := f.Properties
		if !f.inCity(city) || !strings.EqualFold(p.Countrycode, "RU") {
			continue
		}
		if p.Type == "street" {
			add(p.Name, "")
		}
		if p.Housenumber != "" {
			add(p.Street, p.Housenumber)
		}
	}
	for _, h := range houses {
		if cityKey(h.City) == cityKey(city) {
			if streetOnly {
				add(h.Street, "")
			} else {
				add(h.Street, h.House)
			}
		}
	}

	sort.SliceStable(options, func(i, j int) bool {
		a, b := options[i], options[j]
		if numberKey != "" {
			return addressKey(a.House) == numberKey && addressKey(b.House) != numberKey
		}
		if (a.House != "") != (b.House != "") {
			return a.House != ""
		}
		return streetMatches(streetQuery, a.Street, false) && !streetMatches(streetQuery, b.Street, false)
	})
	if len(options) == 0 && err != nil {
		http.Error(w, "Подсказки временно недоступны", http.StatusServiceUnavailable)
		return
	}
	labels := []string{}
	for _, option := range options {
		labels = append(labels, strings.TrimSpace(option.Street+" "+option.House))
		if len(labels) == 5 {
			break
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(labels)
}
