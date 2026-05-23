document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");
    const clearBtn = document.getElementById("clearBtn");
    const resultsContainer = document.getElementById("recommendation_results");
    let recommendationsData = null;


    function setPageContent(pageName) {
        const content = document.getElementById("content");
        if (!content) return;

        // clear search results when switching pages
        if (resultsContainer) {
            resultsContainer.innerHTML = "";
        }

        const pages = {
            home: `
                <h1>Discover Your Next Adventure with Traveloko</h1>
                <p>Explore the world with us... Lorem ipsum dolor sit amet consectetur adipisicing elit. Numquam doloremque magni nesciunt quae dolorum magnam esse fugiat rerum, ullam maxime sunt in, illum saepe perferendis enim repellendus, possimus molestiae beatae..</p>
            `,
            about: `
                <h1>About Us</h1>
                <p>Learn more about Traveloko and our mission to help you discover the world.</p>
                <p>Feel free to explore our business and learn more about what we offer!</p>
                <div id="about_container">
                    <div class="items">
                        <h2>OUR TEAM
                            <span class="material-symbols-outlined">account_circle</span>
                        </h2>
                    </div>
                    <div class="items">
                        <h3>Anh Nguyen</h3>
                        <p>Java Dev</p>
                    </div>
                    <div class="items">
                        <h3>Nguyen Anh</h3>
                        <p>Python Dev</p>
                    </div>
                    <div class="items">
                        <h3>Nguyen Tako</h3>
                        <p>Design Lead</p>
                    </div>
                </div>
            `,
            contact: `
                <h1>Contact Us</h1>
                <p>Have a question or need travel help? Send your message and we'll get back to you shortly.</p>
                <div id="contact_container">
                    <form class="box_wrap" id="contactForm">
                        <p>Name</p>
                        <input id="contactName" type="text" placeholder="Enter your name" required>
                        <p>Email</p>
                        <input id="contactEmail" type="email" placeholder="Enter your email" required>
                        <p>Message</p>
                        <textarea id="contactMessage" placeholder="Enter your message" required></textarea>
                        <button type="submit">Submit</button>
                    </form>
                </div>
            `
        };

        content.innerHTML = pages[pageName] || pages.home;
    }


    async function loadRecommendations() {
        if (recommendationsData) return recommendationsData;

        try {
            const response = await fetch("./travel_recommendation_api.json");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            recommendationsData = await response.json();
            console.log("Loaded recommendations:", recommendationsData);
            return recommendationsData;
        } catch (error) {
            console.error("Error fetching recommendations JSON:", error);
            if (resultsContainer) {
                resultsContainer.innerHTML = "<p class='error'>Unable to load recommendations right now.</p>";
            }
            return null;
        }
    }

    function createCard(item) {
        return `
            <div class="card">
                <img src="${item.imageUrl}" alt="${item.name}">
                <div class="card-body">
                    <h2>${item.name}</h2>
                    <p>${item.description}</p>
                </div>
            </div>
        `;
    }

    function renderResults(items) {
        if (!resultsContainer) return;

        if (!items || items.length === 0) {
            resultsContainer.innerHTML = "<p class='no-results'>No destinations match your search. Try beach, temple, country, or a place name.</p>";
            return;
        }
        resultsContainer.innerHTML = items.map(createCard).join("");
    }

    async function handleSearch() {
        if (!searchInput) return;

        const query = searchInput.value.trim().toLowerCase();
        const content = document.getElementById("content");
        content.innerHTML = "";
        if (!query) {
            renderResults([]);
            return;
        }

        const data = await loadRecommendations();
        if (!data) return;

        let results = [];

        if (/\bbeaches?\b/.test(query)) {
            results = data.beaches || [];
        } else if (/\btemples?\b/.test(query)) {
            results = data.temples || [];
        } else if (/\bcountries?\b/.test(query)) {
            results = data.countries.flatMap(country => country.cities);
        } else {
            const matchedCountry = data.countries.filter(country => country.name.toLowerCase().includes(query));
            if (matchedCountry.length) {
                results = matchedCountry.flatMap(country => country.cities);
            }
            if (!results.length) {
                results = data.countries.flatMap(country => country.cities.filter(city => city.name.toLowerCase().includes(query)));
            }
            if (!results.length) {
                results = data.temples.filter(item => item.name.toLowerCase().includes(query));
            }
            if (!results.length) {
                results = data.beaches.filter(item => item.name.toLowerCase().includes(query));
            }
        }

        renderResults(results);
    }

    function handleClear() {
        if (searchInput) {
            searchInput.value = "";
        }
        if (resultsContainer) {
            resultsContainer.innerHTML = "";
        }
    }

    if (searchBtn) {
        searchBtn.addEventListener("click", handleSearch);
    }

    if (searchInput) {
        searchInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                handleSearch();
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", handleClear);
    }

    const homeLink = document.getElementById("homeLink");
    const aboutLink = document.getElementById("aboutLink");
    const contactLink = document.getElementById("contactLink");
    const sidebarLinks = document.querySelectorAll(".sidebar-link");

    const handleNavigation = page => {
        setPageContent(page);
    };

    homeLink?.addEventListener("click", event => {
        event.preventDefault();
        handleNavigation("home");
    });

    aboutLink?.addEventListener("click", event => {
        event.preventDefault();
        handleNavigation("about");
    });

    contactLink?.addEventListener("click", event => {
        event.preventDefault();
        handleNavigation("contact");
    });

    sidebarLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            const page = link.dataset.page;
            if (page) {
                handleNavigation(page);
            }
        });
    });
});

