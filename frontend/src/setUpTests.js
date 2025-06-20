require('@testing-library/jest-dom');
const axios = require('axios');

jest.mock('axios');
axios.create = jest.fn(() => axios);