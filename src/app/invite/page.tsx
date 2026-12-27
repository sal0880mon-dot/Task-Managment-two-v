// 'use client'

// import { useRouter, useSearchParams } from 'next/navigation'
// import { api, run } from '@/api'

// const Page = () => {
//   const router = useRouter()
//   const token = useSearchParams().get('token')

//   return (
//     <div className="empty">
//       <h1 className="title mb-3">Workspace invite</h1>
//       <button onClick={() => run(api.post(`/invites/${token}/accept`), () => router.push('/'))} className="btn">Accept invite</button>
//     </div>
//   )
// }

// export default Page
