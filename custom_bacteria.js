// custom_bacteria.js - Customizable Bacteria for Sandboxels
// Load after betterMenuScreens.js and elementsManager.js

if (!elements || typeof elementsManager === "undefined") {
    console.error("custom_bacteria.js requires elementsManager.js and betterMenuScreens.js");
    alert("Load betterMenuScreens.js and elementsManager.js first!");
}

// Base bacteria template (life category, simple living behavior)
const bacteriaTemplate = {
    color: "#00ff88",
    behavior: behaviors.POWDER, // Base; customizable
    category: "life",
    state: "solid",
    density: 1100,
    tempHigh: 80, // Default survival
    tempLow: -10,
    // Lifespan via tick (custom property)
    tick: function(pixel) {
        // Simple bacteria behaviors: random reproduction, decay over "lifespan", temp death
        if (Math.random() < 0.02) { // Reproduction chance
            tryCreate("bacteria_" + (pixel.customName || "base"), pixel.x + (Math.random() > 0.5 ? 1 : -1), pixel.y);
        }
        // Temp death
        if (pixel.temp > (pixel.maxTemp || 80) || pixel.temp < (pixel.minTemp || -10)) {
            changePixel(pixel, "dead_bacteria");
            return;
        }
        // Lifespan decay
        if (!pixel.lifespan) pixel.lifespan = (pixel.baseLifespan || 500) + Math.random() * 200;
        pixel.lifespan--;
        if (pixel.lifespan <= 0) {
            changePixel(pixel, "dead_bacteria");
        }
    },
    reactions: {
        "water": { elem2: "bacteria_" + (Math.random() > 0.5 ? "base" : "mutated"), chance: 0.05 }, // Spread/grow
        "sugar": { elem2: "bacteria_" + (Math.random() > 0.5 ? "base" : "mutated"), chance: 0.1 }
    }
};

// Dead version (decayed)
elements.dead_bacteria = {
    color: "#555555",
    behavior: behaviors.POWDER,
    category: "life",
    state: "solid",
    tempHigh: 200,
    burn: 5,
    burnTime: 20
};

// Tool/Element that opens customization
elements.custom_bacteria = {
    color: "#00cc66",
    behavior: behaviors.WALL, // Doesn't move
    category: "life",
    state: "solid",
    desc: "Click to customize & spawn bacteria (name, lifespan, temps, etc.)",
    onSelect: function() { // Or tool-like; triggered on selection
        openBacteriaCustomizer();
    },
    tool: function(pixel) { // Fallback if used as tool
        // Could spawn default or re-open
    }
};

// Main customizer function (uses menu system)
function openBacteriaCustomizer() {
    const menu = new MenuScreen("Custom Bacteria Creator", [
        {type: "text", text: "Create your bacteria!"},
        {type: "input", id: "bac_name", label: "Name (no spaces)", value: "my_bacteria", placeholder: "my_bacteria"},
        {type: "input", id: "bac_lifespan", label: "Lifespan (ticks)", value: "600", type: "number"},
        {type: "input", id: "bac_min_temp", label: "Min Temp (°C)", value: "-20", type: "number"},
        {type: "input", id: "bac_max_temp", label: "Max Temp (°C)", value: "60", type: "number"},
        {type: "select", id: "bac_behavior", label: "Base Behavior", options: ["POWDER", "LIQUID", "STURDYPOWDER", "WALL"]},
        {type: "input", id: "bac_color", label: "Color (hex)", value: "#00ff88"},
        {type: "checkbox", id: "bac_reproduce", label: "Reproduce", checked: true},
        {type: "button", text: "Create & Spawn", onclick: createCustomBacteria}
    ]);
    menu.open();
}

function createCustomBacteria() {
    const name = document.getElementById("bac_name").value.trim().replace(/\s+/g, "_") || "custom_bac";
    const fullName = "bacteria_" + name;
    
    if (elements[fullName]) {
        alert("Element exists! Choose different name.");
        return;
    }
    
    const lifespan = parseInt(document.getElementById("bac_lifespan").value) || 500;
    const minT = parseFloat(document.getElementById("bac_min_temp").value) || -10;
    const maxT = parseFloat(document.getElementById("bac_max_temp").value) || 60;
    const behStr = document.getElementById("bac_behavior").value;
    const col = document.getElementById("bac_color").value || "#00ff88";
    const reproduce = document.getElementById("bac_reproduce").checked;
    
    // Clone template + overrides
    elements[fullName] = JSON.parse(JSON.stringify(bacteriaTemplate)); // Deep-ish copy
    elements[fullName].name = fullName; // For manager compat
    elements[fullName].color = col;
    elements[fullName].category = "life";
    elements[fullName].baseLifespan = lifespan;
    elements[fullName].minTemp = minT;
    elements[fullName].maxTemp = maxT;
    elements[fullName].behavior = behaviors[behStr] || behaviors.POWDER;
    elements[fullName].customName = name;
    
    // Customize tick for reproduction
    if (reproduce) {
        const oldTick = elements[fullName].tick;
        elements[fullName].tick = function(pixel) {
            oldTick(pixel);
            if (Math.random() < 0.03) {
                const nx = pixel.x + (Math.random() > 0.5 ? 1 : -1);
                tryCreate(fullName, nx, pixel.y);
            }
        };
    }
    
    // Add to elementsManager storage if available
    if (typeof elementsManager !== "undefined" && elementsManager.saveElement) {
        elementsManager.saveElement(elements[fullName]);
    }
    
    alert(`Created ${fullName}! Select it from Life category or use Custom Bacteria tool to spawn more.`);
    
    // Auto-select for spawning
    if (currentElement) currentElement = fullName;
}

// Optional: Add more behaviors, reactions, etc. via further customization in future updates

console.log("custom_bacteria.js loaded! Use Custom Bacteria in Life category.");