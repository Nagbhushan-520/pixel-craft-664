import React from 'react';
import Header from '../components/Header';
import Banner from '../components/Banner';
import FeatureOverview from '../components/FeatureOverview';
import Footer from '../components/Footer';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <Header />
      <main>
        <Banner />
        <FeatureOverview />
      </main>
      <Footer />
    </div>
  );
};

export default Home;