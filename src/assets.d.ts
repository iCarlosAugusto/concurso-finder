declare module '*.png' {
  const source: import('expo-image').ImageSource | number;
  export default source;
}
