import { Link } from "react-router-dom";

const NotFound = ({ homePath = "/" }: { homePath?: string }) => {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <div className="animate-fade-in">
        <h1 className="mb-4 font-impact text-7xl text-white sm:text-9xl">404</h1>
        <p className="text-xl tracking-tight text-white/60">
          Trang bạn tìm không tồn tại hoặc đã được chuyển đi.{" "}
          <Link to={homePath} className="text-[#b8acd9] underline underline-offset-4 hover:text-white">
            Về Dashboard
          </Link>
        </p>
      </div>
    </div>
  );
};

export default NotFound;
