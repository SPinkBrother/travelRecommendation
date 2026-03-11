document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");
    const clearBtn = document.getElementById("clearBtn");
    const container = document.getElementById("recommendation_results");

    let recommendationsData = null;

    async function loadData() {
        if (recommendationsData) return recommendationsData;

        try {
            const response = await fetch("./travel_recommendation_api.json");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            recommendationsData = await response.json();
            return recommendationsData;
        } catch (error) {
            console.error("Error fetching recommendations JSON:", error);
            container.innerHTML = "<p>Sorry, we couldn't load recommendations right now.</p>";
            return null;
        }
    }

    function renderResults(countries) {
        container.innerHTML = "";

        if (!countries || countries.length === 0) {
            container.innerHTML = "<p>No destinations match your search.</p>";
            return;
        }

        countries.forEach(country => {
            const card = document.createElement("div");
            card.classList.add("card");

            card.innerHTML = `
                <img src="${country.imageUrl}" alt="${country.name}">
                <h2>${country.name}</h2>
                <p>${country.description}</p>
            `;

            container.appendChild(card);
        });
    }

    async function handleSearch() {
        const query = searchInput.value.trim().toLowerCase();
        const data = await loadData();
        if (!data) return;

        let results = [];

        // search beach
        if (query.includes("beach")) {
            results = data.beaches || [];
        }
    
        else if (query.includes("country")) {
            results = data.countries || [];
        }

        // search temple
        else if (query.includes("temple")) {
            results = data.temples || [];
        }
    
        // search country name
        else {
            (data.countries || []).forEach(country => {
                if (country.name.toLowerCase().includes(query)) {
                    results = results.concat(country.cities);
                }
            });
        }
        renderResults(results);
    }

    function handleClear() {
        searchInput.value = "";
        container.innerHTML = "";
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener("click", handleSearch);
        searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                handleSearch();
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", handleClear);
    }
});