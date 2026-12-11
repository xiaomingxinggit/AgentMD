import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import type { DesktopRuntime } from './runtime'

function App() {
  const runtime: DesktopRuntime | undefined = window.desktopRuntime

  return (
    <>
      <header className="topbar">
        <span className="wordmark">PersonalAI</span>
      </header>
      <main className="workspace">
        <h1>应用启动检查</h1>
        <section className="runtime" aria-label="当前运行环境">
          <dl>
            <div>
              <dt>运行目标</dt>
              <dd>{runtime ? 'Electron 桌面' : 'Web 浏览器'}</dd>
            </div>
            {runtime && (
              <>
                <div>
                  <dt>平台</dt>
                  <dd>{runtime.platform}</dd>
                </div>
                <div>
                  <dt>Electron</dt>
                  <dd>{runtime.electron}</dd>
                </div>
              </>
            )}
          </dl>
        </section>
      </main>
    </>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root.')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
