import React from 'react';
import Heisenberg from '../../Images/Heisenberg.svg';

const Header = () => {
    return (
        <nav className="bg-gray-800 py-2 mt-0 fixed w-full top-0 z-20">
            <div className="max-w-6xl mx-auto px-5 md:px-8 flex items-center justify-between">
                <div className="flex text-white font-extrabold">
                    <a className="text-white no-underline hover:text-white hover:no-underline p-2 border-2 border-solid border-white" href="/">
                        <img src={Heisenberg} alt="Home" className="h-12 hover:animate-pulse" />
                    </a>
                </div>
                <div className="flex">
                    <ul className="list-reset flex items-center md:space-x-3">
                        <li>
                            <a className="inline-block py-2.5 px-2 md:px-4 text-white no-underline" href="/">Characters</a>
                        </li>
                        <li>
                            <a className="inline-block py-2.5 pl-2 md:pl-4 text-white no-underline" href="/death_generator">Death Generator</a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Header;