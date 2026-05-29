// // src/environments/environments.js

// const environments = {
//   development: {
//     apiBaseUrl: process.env.REACT_APP_API_BASE_URL,
//     apiTimeout: parseInt(process.env.REACT_APP_API_TIMEOUT) || 30000,
//     apiKey: process.env.REACT_APP_API_KEY || "",
//     logLevel: "debug",
//     enableMocking: false,
//   },
//   staging: {
//     apiBaseUrl: "https://staging-api.example.com/api",
//     apiTimeout: 30000,
//     apiKey: "",
//     logLevel: "info",
//     enableMocking: false,
//   },
//   production: {
//     apiBaseUrl: "https://api.example.com/api",
//     apiTimeout: 30000,
//     apiKey: "",
//     logLevel: "error",
//     enableMocking: false,
//   },
// };

// // Pick current environment
// const currentEnvironment = process.env.REACT_APP_ENV || "development";

// export default environments[currentEnvironment];



// src/environments/environments.js
const environments = {
    development: {
        apiBaseUrl: process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api",
        apiTimeout: parseInt(process.env.REACT_APP_API_TIMEOUT) || 30000,
        apiKey: process.env.REACT_APP_API_KEY || "",
        logLevel: "debug",
        enableMocking: false,
    },
    staging: {
        apiBaseUrl: "https://staging-api.example.com/api",
        apiTimeout: 30000,
        apiKey: process.env.REACT_APP_API_KEY || "",
        logLevel: "info",
        enableMocking: false,
    },
    production: {
        apiBaseUrl: "https://api.example.com/api",
        apiTimeout: 30000,
        apiKey: process.env.REACT_APP_API_KEY || "",
        logLevel: "error",
        enableMocking: false,
    },
};

const currentEnvironment = process.env.REACT_APP_ENV || "development";

export default environments[currentEnvironment];