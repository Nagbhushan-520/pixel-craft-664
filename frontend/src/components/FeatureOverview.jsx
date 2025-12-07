import React from 'react';
import { Wand2, Layers, Palette, Zap, Users, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const FeatureOverview = () => {
  const features = [
    {
      icon: <Wand2 className="w-8 h-8" />,
      title: "AI-Powered Design",
      description: "Let our intelligent algorithms suggest perfect layouts, colors, and elements for your vision.",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: <Layers className="w-8 h-8" />,
      title: "Professional Templates",
      description: "Choose from thousands of expertly crafted templates for every occasion and industry.",
      gradient: "from-pink-500 to-red-500"
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: "Intuitive Editor",
      description: "Drag, drop, and customize with ease. No design skills needed - just your creativity.",
      gradient: "from-blue-500 to-purple-500"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Lightning Fast",
      description: "Create stunning designs in minutes, not hours. Streamlined workflow for maximum efficiency.",
      gradient: "from-yellow-500 to-orange-500"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Team Collaboration",
      description: "Work together seamlessly with real-time collaboration and shared design libraries.",
      gradient: "from-green-500 to-teal-500"
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: "Export Anywhere",
      description: "Download in any format you need - PNG, JPG, PDF, or SVG. Perfect for print and web.",
      gradient: "from-indigo-500 to-blue-500"
    }
  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Everything You Need
            </span>
            <br />
            <span className="text-gray-800">to Create Amazing Designs</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            DesignEase combines powerful features with simplicity, making professional design 
            accessible to everyone. From beginners to pros, create with confidence.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="group bg-white/60 backdrop-blur-md border border-white/20 rounded-2xl p-8 hover:bg-white/80 transition-all duration-300 hover:transform hover:scale-105 hover:shadow-xl"
            >
              <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-md border border-white/20 rounded-3xl p-12">
            <h3 className="text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Ready to Transform Your Ideas?
              </span>
            </h3>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of creators who are already designing with ease. 
              Start your creative journey today - it's completely free!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/auth" 
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-full text-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Start Creating Now
              </Link>
              <Link 
                to="/auth" 
                className="bg-white/80 backdrop-blur-md border border-white/20 text-gray-700 px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-purple-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Watch Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureOverview;