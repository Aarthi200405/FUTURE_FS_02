import { render, screen, act } from '@testing-library/react';
import App from './App';

beforeAll(() => {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    value: jest.fn(() => ({
      fillRect: () => {},
      clearRect: () => {},
      getImageData: () => ({ data: [] }),
      putImageData: () => {},
      createImageData: () => [],
      setTransform: () => {},
      drawImage: () => {},
      save: () => {},
      fillText: () => {},
      restore: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      closePath: () => {},
      stroke: () => {},
      arc: () => {},
      fill: () => {},
      measureText: () => ({ width: 0 }),
      canvas: document.createElement('canvas')
    }))
  });
});

test('renders the dark landing page hero content', () => {
  jest.useFakeTimers();

  render(<App />);

  act(() => {
    jest.advanceTimersByTime(22000);
  });

  expect(screen.getByText(/3d visibility for your pipeline/i)).toBeInTheDocument();

  jest.useRealTimers();
});
