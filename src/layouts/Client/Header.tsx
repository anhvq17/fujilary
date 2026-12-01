import { Link } from "react-router-dom";

const ClientHeader = () => {
  return (
    <header className="fixed top-0 left-0 w-full h-[77px] bg-black z-50">
      <div className="max-w-[1280px] mx-auto px-14 h-full flex items-center justify-between">
        <Link to="/" className="text-4xl text-white tracking-loose font-changa italic">
          fuji<span className="text-[#5f518e]">lary</span>
        </Link>
        <nav className="flex items-center text-white space-x-24 text-xl font-sans tracking-tighter">
          <Link to="/" className="relative transition-all hover:text-white after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-white after:transition-all after:duration-300 hover:after:w-full">home</Link>
          <Link to="/about" className="relative transition-all hover:text-white after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-white after:transition-all after:duration-300 hover:after:w-full">about</Link>
          <Link to="/work" className="relative transition-all hover:text-white after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-white after:transition-all after:duration-300 hover:after:w-full">work</Link>
          <button
            onClick={() => {
              const footer = document.querySelector("footer");
              footer?.scrollIntoView({ behavior: "smooth" });
            }}
            className="relative transition-all text-white hover:text-white after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-white after:transition-all after:duration-300 hover:after:w-full">
            contact
          </button>
        </nav>
      </div>
    </header>
  );
};

export default ClientHeader;