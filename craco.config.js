module.exports = {
  jest: {
    configure: {
      transformIgnorePatterns: [
        "node_modules/(?!(\\@mui|\\@babel|dayjs|uuid|\\@react-pdf|jspdf)/)"
      ],
    },
  },
};