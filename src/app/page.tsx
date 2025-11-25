import SqlEditor from "@/components/SqlEditor";
import ERDCanvas from "@/components/ERDCanvas";
import Toolbar from "@/components/Toolbar";
import ErrorPanel from "@/components/ErrorPanel";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[1400px] p-6 flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">DB → ERD Visualizer</h1>
          <p className="text-textSoft text-sm">
            Pega tu SQL (PostgreSQL DDL) y genera un diagrama editable.
          </p>
        </div>
        <Toolbar />
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-panel border border-border rounded-2xl shadow-soft p-4">
          <SqlEditor />
          <ErrorPanel />
        </div>

        <div className="bg-panel border border-border rounded-2xl shadow-soft p-2">
          {/* De momento vacío hasta que conectemos acciones */}
          <div className="bg-panel border border-border rounded-2xl shadow-soft p-2">
            <ERDCanvas />
          </div>
        </div>
      </section>

      <footer className="text-center text-xs text-textSoft pt-4">
        Created by <span className="text-text font-semibold">Chabelly Lezcano</span> 🚀
      </footer>
    </main>
  );
}
