import { Link } from "react-router-dom";

const ClientHeader = () => (
  <header className="fixed left-0 top-0 z-50 h-[77px] w-full border-b border-white/10 bg-black">
    <div className="flex h-full items-center justify-between px-5 sm:px-10 md:px-14">
      <Link to="/" className="font-changa text-3xl text-white md:hidden">
        fuji<span className="text-[#5f518e]">lary</span>
      </Link>
      <p className="hidden text-sm text-white/40 md:block">Personal workspace</p>
      <p className="text-sm text-white/50">My Salary Tracker</p>
    </div>
  </header>
);

export default ClientHeader;
