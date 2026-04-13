// src/components/HamburgerMenuButton.tsx
interface HamburgerMenuButtonProps {
  onClick: () => void;
}

const HamburgerMenuButton = ({ onClick }: HamburgerMenuButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="text-white p-2 rounded-md hover:bg-indigo-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 z-50"
      aria-label="Abrir menu"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 6h16M4 12h16M4 18h16"
        />
      </svg>
    </button>
  );
};

export default HamburgerMenuButton;