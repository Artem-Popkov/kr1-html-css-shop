package main

import (
	_ "embed"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
)

//go:embed products.json
var catalog []byte

type Variant struct {
	Height    int
	Diameter  int
	Price     int
	Available bool
}
type Product struct {
	ID              string
	Title           string
	DiscountPercent int
	IsAvailable     bool
	Price           int
	Category        string
	Label           string
	Variants        []Variant
}

func main() {
	port := flag.Int("port", 8768, "локальный порт магазина")
	flag.Parse()
	addr := fmt.Sprintf("127.0.0.1:%d", *port)
	if _, err := os.Stat("index.html"); err != nil {
		log.Fatal("Запусти из папки сайта: go run ./backend")
	}
	var products []Product
	if err := json.Unmarshal(catalog, &products); err != nil {
		log.Fatal(err)
	}
	var extras []Product
	if err := json.Unmarshal(accessoryData, &extras); err != nil {
		log.Fatal(err)
	}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/order-total", orderCalculator(append(products, extras...)))
	mux.HandleFunc("GET /api/address-suggestions", suggestAddress)
	mux.HandleFunc("GET /api/city-suggestions", suggestCities)
	mux.HandleFunc("GET /api/pickup-points", pickupSearch)

	mux.HandleFunc("GET /api/products", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Write(catalog)
	})
	mux.HandleFunc("GET /api/products/{id}/variant", func(w http.ResponseWriter, r *http.Request) {
		height, err := strconv.Atoi(r.URL.Query().Get("height"))
		if err != nil || height <= 0 {
			http.Error(w, "Укажи высоту в сантиметрах", 400)
			return
		}
		for _, p := range products {
			if p.ID != r.PathValue("id") {
				continue
			}
			for _, v := range p.Variants {
				if v.Height != height {
					continue
				}
				discount := (v.Price*p.DiscountPercent + 50) / 100
				final := v.Price - discount
				log.Printf("GET %s | %s | %d см | диаметр %d см | %d ₽ − %d ₽ = %d ₽", r.URL.RequestURI(), p.Title, height, v.Diameter, v.Price, discount, final)
				w.Header().Set("Content-Type", "application/json; charset=utf-8")
				json.NewEncoder(w).Encode(map[string]any{"height": height, "diameter": v.Diameter, "price": v.Price, "discount": discount, "finalPrice": final, "available": p.IsAvailable && v.Available})
				return
			}
		}
		http.NotFound(w, r)
	})
	// Для статического просмотра на Pages остаётся локальная копия js/data.js.
	mux.HandleFunc("GET /js/data.js", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		fmt.Fprintf(w, "const shopProducts = %s;\nconst demoProduct = shopProducts.find(p => p.id === 'elegant');\nconst variantApiEnabled = true;", catalog)
	})
	mux.Handle("/", http.FileServer(http.Dir(".")))
	log.Printf("Тихий лес: http://%s/products/elegant.html", addr)
	log.Fatal(http.ListenAndServe(addr, mux))
}
