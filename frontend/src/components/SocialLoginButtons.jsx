import React from 'react';
import { Chrome, Github, Facebook } from 'lucide-react';

const SocialLoginButtons = () => {
  const handleSocialLogin = async (provider) => {
    try {
      // TODO: Connect to the backend API when ready.
      // const response = await fetch(`http://localhost:8000/api/auth/${provider}`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json'
      //   }
      // });
      // 
      // if (!response.ok) {
      //   throw new Error(`${provider} login failed`);
      // }
      // 
      // const data = await response.json();
      // window.location.href = data.redirectUrl;

      // Mock social login for now
      console.log(`Initiating ${provider} login...`);
      alert(`${provider} login would redirect to OAuth provider in a real implementation.`);
      
    } catch (error) {
      console.error(`${provider} login error:`, error);
      alert(`Failed to login with ${provider}. Please try again.`);
    }
  };

  const socialProviders = [
    {
      name: 'Google',
      icon: <Chrome className="w-5 h-5" />,
      gradient: 'from-red-500 to-yellow-500',
      hoverGradient: 'hover:from-red-600 hover:to-yellow-600',
      textColor: 'text-white'
    },
    {
      name: 'GitHub',
      icon: <Github className="w-5 h-5" />,
      gradient: 'from-gray-800 to-gray-900',
      hoverGradient: 'hover:from-gray-900 hover:to-black',
      textColor: 'text-white'
    },
    {
      name: 'Facebook',
      icon: <Facebook className="w-5 h-5" />,
      gradient: 'from-blue-600 to-blue-700',
      hoverGradient: 'hover:from-blue-700 hover:to-blue-800',
      textColor: 'text-white'
    }
  ];

  return (
    <div className="space-y-3">
      {socialProviders.map((provider) => (
        <button
          key={provider.name}
          onClick={() => handleSocialLogin(provider.name.toLowerCase())}
          className={`w-full bg-gradient-to-r ${provider.gradient} ${provider.hoverGradient} ${provider.textColor} py-3 px-6 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center space-x-3`}
        >
          {provider.icon}
          <span>Continue with {provider.name}</span>
        </button>
      ))}
      
      {/* Alternative: Single row layout for larger screens */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-3 gap-3 mt-4">
          {socialProviders.map((provider) => (
            <button
              key={`${provider.name}-alt`}
              onClick={() => handleSocialLogin(provider.name.toLowerCase())}
              className={`bg-gradient-to-r ${provider.gradient} ${provider.hoverGradient} ${provider.textColor} py-3 px-4 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center`}
              title={`Continue with ${provider.name}`}
            >
              {provider.icon}
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-gray-500 mt-2">
          Quick sign in with your favorite platform
        </p>
      </div>
    </div>
  );
};

export default SocialLoginButtons;