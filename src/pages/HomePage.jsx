import { useState } from 'react';
import Category from '../features/menu/Category';
import Menu from '../features/menu/Menu';
import items from '../features/menu/data';

const categories = ['all', ...new Set(items.map((item) => item.category))];

const HomePage = () => {
  const [menuItems, setMenuItems] = useState(items);

  const filterItems = (category) => {
    setMenuItems(category === 'all' ? items : items.filter((item) => item.category === category));
  };

  return (
    <main>
      <section className="menu section">
        <div className="title">
          <h2>Our Menu</h2>
          <div className="underline"></div>
        </div>
        <Category categories={categories} onSelect={filterItems} />
        <Menu menuItems={menuItems} />
      </section>
    </main>
  );
};

export default HomePage;
