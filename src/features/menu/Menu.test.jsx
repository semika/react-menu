import { render, screen, fireEvent } from '@testing-library/react';
import HomePage from '../../pages/HomePage';
import items from './data';

test('shows all menu items by default', () => {
  render(<HomePage />);
  expect(screen.getAllByRole('article')).toHaveLength(items.length);
});

test('filters menu items by category', () => {
  render(<HomePage />);
  fireEvent.click(screen.getByRole('button', { name: 'shakes' }));

  const shakes = items.filter((item) => item.category === 'shakes');
  expect(screen.getAllByRole('article')).toHaveLength(shakes.length);
});
