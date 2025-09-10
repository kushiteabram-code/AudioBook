import React from 'react';

interface HeaderProps {
  title: string;
  subtitle: string;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="py-8 text-center border-b border-yellow-400/10">
      <div className="container mx-auto px-4 sm:px-6 md:px-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-yellow-400 tracking-wider font-serif uppercase">
          {title}
        </h1>
        <p className="mt-4 text-lg sm:text-xl text-slate-300 font-light max-w-4xl mx-auto">
          {subtitle}
        </p>
      </div>
    </header>
  );
};

export default Header;