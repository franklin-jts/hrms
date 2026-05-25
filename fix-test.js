const fs = require('fs');
const newTest = import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import App from './App';

const store = configureStore({
  reducer: {
    auth: (state = { isLoggedIn: false, superAdmin: false }) => state,
  },
});

test('renders without crashing', () => {
  render(
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  );
});
;
fs.writeFileSync('src/App.test.js', newTest);
console.log('App.test.js updated!');
