import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap } from 'lucide-react';

const Banner = () => {
  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-blue-600/10"></div>
      <div className="absolute top-20 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
      <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000"></div>

      <div className="relative max-w-7xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center bg-white/60 backdrop-blur-md border border-white/20 rounded-full px-6 py-2 mb-8">
          <Sparkles className="w-4 h-4 text-purple-500 mr-2" />
          <span className="text-sm font-medium text-gray-700">Design Made Simple for Everyone</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl md:text-7xl font-bold mb-8">
          <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
            Create Stunning
          </span>
          <br />
          <span className="text-gray-800">Designs Effortlessly</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
          Unleash your creativity with DesignEase - the intuitive design platform that transforms ideas into beautiful visuals. 
          <span className="font-semibold text-purple-600">No design experience required.</span>
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link 
            to="/auth" 
            className="group bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-full text-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
          >
            Start Creating for Free
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link 
            to="/auth" 
            className="group bg-white/80 backdrop-blur-md border border-white/20 text-gray-700 px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
          >
            <Zap className="w-5 h-5 mr-2 text-yellow-500" />
            Browse Templates
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="bg-white/60 backdrop-blur-md border border-white/20 rounded-2xl p-6">
            <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              50K+
            </div>
            <div className="text-gray-600 font-medium">Happy Creators</div>
          </div>
          <div className="bg-white/60 backdrop-blur-md border border-white/20 rounded-2xl p-6">
            <div className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-blue-600 bg-clip-text text-transparent mb-2">
              1M+
            </div>
            <div className="text-gray-600 font-medium">Designs Created</div>
          </div>
          <div className="bg-white/60 backdrop-blur-md border border-white/20 rounded-2xl p-6">
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              99%
            </div>
            <div className="text-gray-600 font-medium">Satisfaction Rate</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;