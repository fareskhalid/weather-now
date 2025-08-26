import './App.css';
import { useState, useEffect } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Container, Typography, Button, Box, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import 'moment/locale/ar';
import { useTranslation } from 'react-i18next';

const theme = createTheme({
  typography: {
    fontFamily: 'IBM, Arial',
  },
});

const locations = [
  'Cairo',
  'Alexandria',
  'Qena',
  'Luxor',
  'Aswan',
  'Damanhour',
  'Al Mansoura',
  'Port Said',
  'Sohag',
  'Al Fayyum',
  'Al Minya',
  'Al Suways',
  'Sharm El-Sheikh',
  'Hurghada',
  'Marsa Matruh',
  'Marsa Alam',
  'Halayeb',
];

let cancelToken;

function App() {
  const { t, i18n } = useTranslation();
  const [dateTime, setDateTime] = useState(moment().format('dddd D-MM-YYYY'));
  const [currentLocale, setCurrentLocale] = useState('ar');
  const [location, setLocation] = useState('Cairo');
  const [coordinates, setCoordinates] = useState({ lat: null, lon: null });
  const [weatherData, setWeatherData] = useState({ temp: null, temp_min: null, temp_max: null, description: '', icon: '04d' });

  const handleLocationChange = (event) => {
    setLocation(event.target.value);
  };

  const renderLocationOptions = () => {
    return locations.map((loc, index) => (
      <MenuItem key={index} value={loc}>{t(loc)}</MenuItem>
    ));
  };

  const handleLanguageChange = () => {
    const newLocale = currentLocale === 'ar' ? 'en' : 'ar';
    setCurrentLocale(newLocale);
  };

  const getLocationCoordinates = (locationName) => {
    console.log(locationName);
    const response = axios.get(
      `http://api.openweathermap.org/geo/1.0/direct?q=${locationName}&limit=1&appid=659a5347be281f5a6875c328cb759ba4`,
      {
        cancelToken: new axios.CancelToken(c => cancelToken = c)
      }
    );
    response.then((response) => {
      if (response.data && response.data.length > 0) {
        const { lat, lon } = response.data[0];
        setCoordinates({ lat, lon });
      } else {
        console.error('No data found for the specified location.');
      }
    })
      .catch((error) => {
        console.error('Error fetching location coordinates.');
      });
  };

  const getWeatherData = (lat, lon) => {
    axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=659a5347be281f5a6875c328cb759ba4${currentLocale === 'ar' ? '&lang=ar' : ''}`,
      {
        cancelToken: new axios.CancelToken(c => cancelToken = c)
      }
    )
      .then(response => {
        const tempInCelsius = Math.round(response.data.main.temp - 273.15);
        const tempMinInCelsius = Math.round(response.data.main.temp_min - 273.15);
        const tempMaxInCelsius = Math.round(response.data.main.temp_max - 273.15);
        setWeatherData({
          temp: tempInCelsius,
          temp_min: tempMinInCelsius,
          temp_max: tempMaxInCelsius,
          description: response.data.weather[0].description,
          icon: response.data.weather[0].icon,
        });
      })
      .catch(error => {
        console.error('Error fetching weather data:', error);
      });
  };

  useEffect(() => {
    setDateTime(moment().format('dddd D-MM-YYYY'));
  }, []);

  useEffect(() => {
    moment.locale(currentLocale);
    setDateTime(moment().format('dddd D-MM-YYYY'));
    i18n.changeLanguage(currentLocale);
    console.log('Locale changed to:', currentLocale);
  }, [currentLocale]);

  useEffect(() => {
    getLocationCoordinates(location);
    return () => {
      if (cancelToken) {
        cancelToken();
      }
    };
  }, [location]);

  useEffect(() => {
    if (coordinates.lat && coordinates.lon) {
      getWeatherData(coordinates.lat, coordinates.lon);
    }
    return () => {
      if (cancelToken) {
        cancelToken();
      }
    };
  }, [coordinates, currentLocale]);

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="sm" dir={currentLocale === 'ar' ? 'rtl' : 'ltr'}>
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="locationSelection">
            <Box sx={{ minWidth: 120, marginBottom: '20px', marginTop: '40px' }} dir="ltr">
              <FormControl fullWidth>
                <InputLabel id="location-label" style={{ color: 'white' }}>{t("Location")}</InputLabel>
                <Select
                  labelId="location-label"
                  id="location-select"
                  value={location}
                  label={t("Location")}
                  onChange={handleLocationChange}
                  style={{ color: 'white' }}
                >
                  {renderLocationOptions()}
                </Select>
              </FormControl>
            </Box>
          </div>
          <div className="card weather-info" style={{ background: "rgb(28 52 91 / 36%)", color: 'white', padding: '20px', margin: '0 5px', borderRadius: '10px', width: '100%', boxShadow: '0px 11px 1px rgba(0,0,0,0.05)' }}>
            <div className="card-header" style={{ display: 'flex', alignItems: 'end', justifyContent: 'start', flexWrap: 'wrap' }}>
              <Typography variant="h2" style={{ marginRight: '20px', fontWeight: 'bold' }}>
                {t(location) || t("Choose Location")}
              </Typography>
              <Typography variant="h5" style={{ marginRight: '20px' }}>
                {dateTime}
              </Typography>
            </div>
            <hr style={{ color: 'white', opacity: '0.2' }} />
            <div className='card-body' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap' }}>
              <div className="temperature-section">
                <Typography variant="h1">
                  {weatherData.temp}°
                </Typography>
                {/* TODO: Icon */}
                <Typography variant="h5" style={{ marginTop: '10px', color: 'lightgray' }}>
                  {weatherData.description}
                </Typography>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px' }}>
                  <Typography variant="h6">
                    {t("Min")} {weatherData.temp_min}°
                  </Typography>
                  <Typography variant="h6" style={{ margin: '0 10px' }}>
                    |
                  </Typography>
                  <Typography variant="h6">
                    {t("Max")} {weatherData.temp_max}°
                  </Typography>
                </div>
              </div>
              <div className="icon-section">
                <img alt="Weather Icon" src={`https://openweathermap.org/img/wn/${weatherData.icon}@4x.png`} />
              </div>
            </div>
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'end', alignItems: 'center', marginTop: '10px' }}>
            <Button style={{ color: 'white', fontSize: 20, borderRadius: 4 }} onClick={handleLanguageChange}>{t(currentLocale === 'ar' ? 'English' : 'Arabic')}</Button>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginBottom: '20px', color: 'lightgray' }}>
          Made with ❤️ by Fares
        </div>
      </Container>
    </ThemeProvider>
  );
}

export default App;
