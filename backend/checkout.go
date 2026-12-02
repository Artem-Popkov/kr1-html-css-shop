package main

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
)

//go:embed accessories.json
var accessoryData []byte

type orderItem struct {
	ID     string
	Height int
	Qty    int
}
type orderQuote struct {
	Lines    []string `json:"lines"`
	Total    int      `json:"total"`
	Gifts    int      `json:"gifts"`
	Discount int      `json:"discount"`
}

func orderCalculator(products []Product) http.HandlerFunc {
	catalogByID := map[string]Product{}
	for _, p := range products {
		catalogByID[p.ID] = p
	}
	return func(w http.ResponseWriter, r *http.Request) {
		var request struct{ Items []orderItem }
		decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 64<<10))
		decoder.DisallowUnknownFields()
		if decoder.Decode(&request) != nil || decoder.Decode(new(any)) != io.EOF || len(request.Items) == 0 || len(request.Items) > 200 {
			http.Error(w, "Проверьте состав заказа", 400)
			return
		}
		quote := orderQuote{}
		for _, item := range request.Items {
			p, ok := catalogByID[item.ID]
			if !ok || item.Qty < 1 || item.Qty > 9999 {
				http.Error(w, "Проверьте товар и количество", 422)
				return
			}
			price := 0
			label := p.Label
			if p.Category != "" && item.Height == 0 {
				price = p.Price
			} else if p.IsAvailable {
				for _, v := range p.Variants {
					if v.Height == item.Height && v.Available {
						price = v.Price
						label = fmt.Sprintf("%d см", v.Height)
						break
					}
				}
			}
			if price <= 0 {
				http.Error(w, "Выбранный вариант недоступен", 422)
				return
			}
			discount := (price*p.DiscountPercent + 50) / 100
			subtotal := (price - discount) * item.Qty
			quote.Discount += discount * item.Qty
			quote.Total += subtotal
			quote.Lines = append(quote.Lines, fmt.Sprintf("%s · %s · %d шт. · %s", p.Title, label, item.Qty, rubles(subtotal)))
			if p.ID == "slim" || p.ID == "elegant" {
				quote.Gifts += item.Qty
			}
		}
		if quote.Gifts > 0 {
			quote.Lines = append(quote.Lines, fmt.Sprintf("Гирлянда «Роса», 5 м · %d шт. в подарок · 0 ₽", quote.Gifts))
		}
		log.Printf("POST /api/order-total | позиций %d | скидка %d ₽ | подарков %d | итог %d ₽", len(request.Items), quote.Discount, quote.Gifts, quote.Total)
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(quote)
	}
}
func rubles(n int) string {
	s := fmt.Sprint(n)
	for i := len(s) - 3; i > 0; i -= 3 {
		s = s[:i] + " " + s[i:]
	}
	return s + " ₽"
}
