// src/components/SideMenu.tsx
import { useNavigate } from 'react-router-dom';

interface SideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onDashboardClick?: () => void;
}

const SideMenu = ({ isOpen, onClose, onDashboardClick }: SideMenuProps) => {
  const navigate = useNavigate();

  const handleDashboardClick = () => {
    if (onDashboardClick) {
      onDashboardClick();
    } else {
      navigate('/');
    }
    onClose();
  };

  const handleAnalysisClick = () => {
    navigate('/analysis');
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`
          h-full w-full max-w-sm
          bg-slate-900/95 backdrop-blur-sm
          border-r border-slate-700 shadow-2xl
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          flex flex-col
        `}
      >
        {/* HEADER */}
        <div className="p-6 border-b border-slate-700 bg-gradient-to-r from-indigo-600/20 via-indigo-500/10 to-transparent flex items-center justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-400 to-violet-500 text-white text-lg shadow-lg">
              ⚡
            </span>
            <div>
              <h2 className="text-lg font-semibold text-white">Menu</h2>
              <p className="text-xs text-slate-300 mt-1">
                Navegação principal
              </p>
            </div>
          </div>

          <button
            className="text-slate-300 hover:text-white text-xl transition-colors"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* MENU OPTIONS */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
          {/* OPÇÃO DASHBOARD */}
          <button
            className="
              w-full text-left p-3 rounded-lg
              bg-slate-800/50 border border-slate-700/50
              text-slate-100 hover:border-indigo-500/50 hover:bg-slate-800
              transition-all duration-200
              flex items-center gap-3
            "
            onClick={handleDashboardClick}
          >
            <span className="text-indigo-400">📊</span>
            <div>
              <div className="font-medium">Dashboard</div>
              <div className="text-xs text-slate-400 mt-1">
                QA de Cadastros
              </div>
            </div>
          </button>

          {/* OPÇÃO ANÁLISE DE DOCUMENTOS */}
          <button
            className="
              w-full text-left p-3 rounded-lg
              bg-slate-800/50 border border-slate-700/50
              text-slate-100 hover:border-indigo-500/50 hover:bg-slate-800
              transition-all duration-200
              flex items-center gap-3
            "
            onClick={handleAnalysisClick}
          >
            <span className="text-indigo-400">📋</span>
            <div>
              <div className="font-medium">Solicitar Benefícios</div>
              <div className="text-xs text-slate-400 mt-1">
                Análise de documentos
              </div>
            </div>
          </button>

          {/* OUTRAS OPÇÕES... */}
          <button
            className="
              w-full text-left p-3 rounded-lg
              bg-slate-800/50 border border-slate-700/50
              text-slate-100 hover:border-indigo-500/50 hover:bg-slate-800
              transition-all duration-200
              flex items-center gap-3
            "
            onClick={onClose}
          >
            <span className="text-indigo-400">⚙️</span>
            <div>
              <div className="font-medium">Configurações</div>
              <div className="text-xs text-slate-400 mt-1">
                Preferências do sistema
              </div>
            </div>
          </button>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-slate-700/50 bg-slate-800/30">
          <div className="text-center">
            <div className="text-xs text-slate-400">
              Sistema v1.0.0
            </div>
            <div className="text-[0.65rem] text-slate-500 mt-1">
              © 2024 Todos os direitos reservados
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default SideMenu;