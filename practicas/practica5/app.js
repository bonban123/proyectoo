// Weather App JavaScript
class WeatherApp {
    constructor() {
        this.apiKey = '1cdf28e7e817a7797b2b169780e1d672'; // Usuario debe reemplazar con su clave
        this.baseUrl = 'https://api.openweathermap.org/data/2.5/weather';
        
        // Weather conditions mapping
        this.weatherConditions = {
            'Clear': { background: 'sunny', icon: '☀️' },
            'Rain': { background: 'rainy', icon: '🌧️' },
            'Drizzle': { background: 'rainy', icon: '🌦️' },
            'Clouds': { background: 'cloudy', icon: '☁️' },
            'Snow': { background: 'snowy', icon: '❄️' },
            'Thunderstorm': { background: 'rainy', icon: '⛈️' },
            'Mist': { background: 'cloudy', icon: '🌫️' },
            'Fog': { background: 'cloudy', icon: '🌫️' }
        };

        this.messages = {
            loading: 'Obteniendo tu ubicación...',
            error: {
                location: 'No se pudo obtener tu ubicación',
                api: 'Error al obtener datos del clima',
                network: 'Error de conexión. Revisa tu internet.',
                cityNotFound: 'Ciudad no encontrada',
                apiKey: 'Necesitas configurar tu clave de API de OpenWeatherMap. Reemplaza "1cdf28e7e817a7797b2b169780e1d672" en el código con tu clave gratuita de openweathermap.org'
            }
        };

        this.init();
    }

    init() {
        // Show loading spinner immediately
        this.showLoading();
        
        // Hide other elements initially
        this.hideError();
        this.hideLocationControls();
        this.hideWeatherCard();
        
        // Bind events first
        this.bindEvents();
        
        // Small delay to ensure spinner is visible, then request geolocation
        setTimeout(() => {
            this.requestGeolocation();
        }, 500);
    }

    bindEvents() {
        const searchBtn = document.getElementById('search-btn');
        const cityInput = document.getElementById('city-input');
        const geolocationBtn = document.getElementById('geolocation-btn');

        if (searchBtn) {
            searchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Search button clicked');
                this.searchByCity();
            });
        }

        if (cityInput) {
            cityInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    console.log('Enter pressed in search input');
                    this.searchByCity();
                }
            });
        }

        if (geolocationBtn) {
            geolocationBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Geolocation button clicked');
                this.requestGeolocation();
            });
        }
    }

    requestGeolocation() {
        console.log('Requesting geolocation...');
        this.showLoading('Obteniendo tu ubicación...');
        this.hideError();
        this.hideLocationControls();

        // Check if API key is configured
        if (this.apiKey === 'TU_API_KEY_AQUI') {
            setTimeout(() => {
                this.handleApiError(new Error('API key not configured'));
            }, 1500);
            return;
        }

        if (!navigator.geolocation) {
            this.handleGeolocationError('La geolocalización no está soportada por este navegador');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                console.log('Geolocation success:', latitude, longitude);
                this.fetchWeatherByCoords(latitude, longitude);
            },
            (error) => {
                console.log('Geolocation error:', error);
                setTimeout(() => {
                    this.handleGeolocationError(error.message);
                }, 1000);
            },
            {
                timeout: 10000,
                enableHighAccuracy: true
            }
        );
    }

    async fetchWeatherByCoords(lat, lon) {
        this.showLoading('Obteniendo datos del clima...');
        
        try {
            const url = `${this.baseUrl}?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=es`;
            console.log('Fetching weather by coords:', url);
            const response = await fetch(url);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Invalid API key');
                }
                throw new Error(`Error HTTP: ${response.status}`);
            }
            
            const data = await response.json();
            this.displayWeather(data);
        } catch (error) {
            this.handleApiError(error);
        }
    }

    async searchByCity() {
        const cityInput = document.getElementById('city-input');
        const cityName = cityInput.value.trim();

        console.log('Searching for city:', cityName);

        if (!cityName) {
            this.showError('Por favor ingresa el nombre de una ciudad');
            return;
        }

        // Check if API key is configured
        if (this.apiKey === 'TU_API_KEY_AQUI') {
            this.handleApiError(new Error('API key not configured'));
            return;
        }

        this.showLoading('Buscando ciudad...');
        this.hideError();
        this.hideLocationControls();

        try {
            const url = `${this.baseUrl}?q=${encodeURIComponent(cityName)}&appid=${this.apiKey}&units=metric&lang=es`;
            console.log('Fetching weather by city:', url);
            const response = await fetch(url);
            
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Invalid API key');
                }
                if (response.status === 404) {
                    throw new Error('Ciudad no encontrada');
                }
                throw new Error(`Error HTTP: ${response.status}`);
            }
            
            const data = await response.json();
            this.displayWeather(data);
            cityInput.value = '';
        } catch (error) {
            this.handleApiError(error);
        }
    }

    displayWeather(data) {
        console.log('Displaying weather data:', data);
        this.hideLoading();
        this.hideError();
        this.hideLocationControls();

        // Update weather card elements
        document.getElementById('city-name').textContent = data.name;
        document.getElementById('country-name').textContent = data.sys.country;
        document.getElementById('temperature').textContent = Math.round(data.main.temp);
        document.getElementById('weather-description').textContent = data.weather[0].description;
        document.getElementById('feels-like').textContent = `${Math.round(data.main.feels_like)}°C`;
        document.getElementById('humidity').textContent = `${data.main.humidity}%`;
        document.getElementById('wind-speed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;

        // Set weather icon
        const weatherMain = data.weather[0].main;
        const weatherConfig = this.weatherConditions[weatherMain] || this.weatherConditions['Clear'];
        document.getElementById('weather-icon').textContent = weatherConfig.icon;

        // Change background and start animations
        this.changeBackground(weatherConfig.background);

        // Show weather card
        this.showWeatherCard();
    }

    changeBackground(weatherType) {
        const body = document.body;
        
        // Remove all weather classes
        body.className = body.className.replace(/\b(default|sunny|rainy|cloudy|snowy)\b/g, '');
        
        // Add new weather class
        body.classList.add(weatherType);

        // Stop all animations
        this.stopAnimations();

        // Start appropriate animation
        switch(weatherType) {
            case 'rainy':
                this.startRainAnimation();
                break;
            case 'snowy':
                this.startSnowAnimation();
                break;
        }
    }

    startRainAnimation() {
        const rainContainer = document.getElementById('rain-container');
        rainContainer.classList.add('active');
        
        // Clear existing raindrops
        rainContainer.innerHTML = '';
        
        // Create raindrops
        for (let i = 0; i < 100; i++) {
            const raindrop = document.createElement('div');
            raindrop.classList.add('raindrop');
            raindrop.style.left = Math.random() * 100 + '%';
            raindrop.style.animationDelay = Math.random() * 2 + 's';
            raindrop.style.animationDuration = (Math.random() * 1 + 1) + 's';
            rainContainer.appendChild(raindrop);
        }
    }

    startSnowAnimation() {
        const snowContainer = document.getElementById('snow-container');
        snowContainer.classList.add('active');
        
        // Clear existing snowflakes
        snowContainer.innerHTML = '';
        
        // Create snowflakes
        for (let i = 0; i < 50; i++) {
            const snowflake = document.createElement('div');
            snowflake.classList.add('snowflake');
            snowflake.textContent = '❄';
            snowflake.style.left = Math.random() * 100 + '%';
            snowflake.style.animationDelay = Math.random() * 3 + 's';
            snowflake.style.animationDuration = (Math.random() * 3 + 2) + 's';
            snowflake.style.fontSize = (Math.random() * 10 + 10) + 'px';
            snowContainer.appendChild(snowflake);
        }
    }

    stopAnimations() {
        document.getElementById('rain-container').classList.remove('active');
        document.getElementById('snow-container').classList.remove('active');
    }

    handleGeolocationError(error) {
        console.error('Geolocation error:', error);
        this.hideLoading();
        this.showError(this.messages.error.location);
        this.showLocationControls();
    }

    handleApiError(error) {
        console.error('API error:', error);
        this.hideLoading();
        
        if (error.message.includes('API key not configured') || error.message.includes('Invalid API key')) {
            this.showError(this.messages.error.apiKey);
        } else if (error.message.includes('Ciudad no encontrada')) {
            this.showError(this.messages.error.cityNotFound);
        } else if (error.message.includes('Failed to fetch')) {
            this.showError(this.messages.error.network);
        } else {
            this.showError(this.messages.error.api);
        }
        
        this.showLocationControls();
    }

    showLoading(message = this.messages.loading) {
        const spinner = document.getElementById('loading-spinner');
        const loadingText = spinner.querySelector('.loading-text');
        if (loadingText) {
            loadingText.textContent = message;
        }
        spinner.classList.remove('hidden');
        console.log('Showing loading:', message);
    }

    hideLoading() {
        document.getElementById('loading-spinner').classList.add('hidden');
        console.log('Hiding loading');
    }

    showError(message) {
        const errorElement = document.getElementById('error-message');
        const errorText = document.getElementById('error-text');
        errorText.textContent = message;
        errorElement.classList.remove('hidden');
        console.log('Showing error:', message);
    }

    hideError() {
        document.getElementById('error-message').classList.add('hidden');
    }

    showLocationControls() {
        document.getElementById('location-controls').classList.remove('hidden');
        console.log('Showing location controls');
    }

    hideLocationControls() {
        document.getElementById('location-controls').classList.add('hidden');
    }

    showWeatherCard() {
        document.getElementById('weather-card').classList.remove('hidden');
    }

    hideWeatherCard() {
        document.getElementById('weather-card').classList.add('hidden');
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing weather app');
    
    // Set default background
    document.body.classList.add('default');
    
    // Start the weather app
    window.weatherApp = new WeatherApp();
});