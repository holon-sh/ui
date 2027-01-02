// Package ui holds Holon Design's styles and appearance script, for pages that a Go
// server renders.
package ui

import (
	"embed"
	"encoding/base64"
	"strings"
)

//go:embed assets
var assets embed.FS

// Stylesheet is assets/styles.css with its fonts inlined.
var Stylesheet = inlineFonts()

// Script is assets/runtime.js. Run it in the head, before the page paints.
var Script = read("assets/runtime.js")

func read(name string) string {
	data, err := assets.ReadFile(name)
	if err != nil {
		panic(err)
	}
	return string(data)
}

func inlineFonts() string {
	style := read("assets/styles.css")
	for _, name := range []string{"libre-caslon-text.woff2", "libre-caslon-text-italic.woff2", "roboto-mono.woff2", "roboto-mono-italic.woff2"} {
		font := base64.StdEncoding.EncodeToString([]byte(read("assets/fonts/" + name)))
		style = strings.ReplaceAll(style, "./fonts/"+name, "data:font/woff2;base64,"+font)
	}
	return style
}
