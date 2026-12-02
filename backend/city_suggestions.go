package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"time"
	"unicode"
)

func cityKey(city string) string {
	return strings.Map(func(r rune) rune {
		if r == 'ё' {
			return 'е'
		}
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			return r
		}
		return -1
	}, strings.ToLower(city))
}

var localCities = map[string]string{}

func suggestCities(w http.ResponseWriter, r *http.Request) {
	query := strings.TrimSpace(r.URL.Query().Get("q"))
	key := cityKey(query)
	queryRunes := []rune(key)
	if len(queryRunes) < 2 || len(query) > 400 {
		http.Error(w, "Введите название города", http.StatusBadRequest)
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 2200*time.Millisecond)
	defer cancel()
	features, err := photon(ctx, "api/", url.Values{
		"q": {query}, "countrycode": {"RU"}, "layer": {"city", "locality"}, "limit": {"15"},
		"osm_tag": {"place:city", "place:town", "place:village", "place:hamlet"},
	})

	type suggestion struct {
		name string
		rank int
	}
	options := []suggestion{}
	seen := map[string]bool{}
	add := func(name string) {
		candidate := cityKey(name)
		if candidate == "" || seen[candidate] {
			return
		}
		rank := 0
		switch {
		case candidate == key:
		case strings.HasPrefix(candidate, key):
			rank = 1
		case len(queryRunes) >= 4:
			candidateRunes := []rune(candidate)
			maxDistance := 1
			if len(queryRunes) >= 8 {
				maxDistance = 2
			}
			if len(candidateRunes) > len(queryRunes)+maxDistance || len(candidateRunes) < len(queryRunes)-maxDistance {
				return
			}
			distance := cityEditDistance(queryRunes, candidateRunes)
			if distance > maxDistance {
				return
			}
			rank = 1 + distance
		default:
			return
		}
		seen[candidate] = true
		options = append(options, suggestion{name, rank})
	}
	for _, f := range features {
		p := f.Properties
		if !strings.EqualFold(p.Countrycode, "RU") || p.OSMKey != "place" {
			continue
		}
		switch p.OSMValue {
		case "city", "town", "village", "hamlet":
			add(p.Name)
		}
	}
	for _, name := range localCities {
		add(name)
	}
	if len(options) == 0 && err != nil {
		http.Error(w, "Подсказки городов временно недоступны", http.StatusServiceUnavailable)
		return
	}

	sort.Slice(options, func(i, j int) bool {
		a, b := options[i], options[j]
		if a.rank != b.rank {
			return a.rank < b.rank
		}
		return a.name < b.name
	})
	names := []string{}
	for _, option := range options {
		names = append(names, option.name)
		if len(names) == 5 {
			break
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(names)
}

func cityEditDistance(a, b []rune) int {
	previous := make([]int, len(b)+1)
	current := make([]int, len(b)+1)
	for j := range previous {
		previous[j] = j
	}
	for i, from := range a {
		current[0] = i + 1
		for j, to := range b {
			cost := 0
			if from != to {
				cost = 1
			}
			current[j+1] = min(current[j]+1, previous[j+1]+1, previous[j]+cost)
		}
		previous, current = current, previous
	}
	return previous[len(b)]
}
