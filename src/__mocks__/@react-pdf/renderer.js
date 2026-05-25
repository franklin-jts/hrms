const React = require('react');

module.exports = {
  pdf: jest.fn(),
  Document: ({ children }) => React.createElement('div', null, children),
  Page: ({ children }) => React.createElement('div', null, children),
  Text: ({ children }) => React.createElement('span', null, children),
  View: ({ children }) => React.createElement('div', null, children),
  StyleSheet: {
    create: (styles) => styles,
  },
};