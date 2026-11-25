import type { ImageSource } from 'expo-image';

declare module '*.png' {
  const source: ImageSource | number;
  export default source;
}
