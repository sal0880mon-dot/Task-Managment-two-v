import Shell from '@/components/Shell'
import './globals.css'

export const metadata = { title: 'Tasks' }

const Layout = ({ children }: any) => {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}

export default Layout