// import React, { useState } from 'react'
// import { Box } from '@mui/material'
// // import styles from './EmailGeneratorForm.module.css'

// const EmailGeneratorForm: React.FC = () => {
//   const [inputType, setInputType] = useState('password')
//   const [isClose, setIsClose] = useState(false)
//   const [prompt, setPrompt] = useState('')
//   const [generatedEmail, setGeneratedEmail] = useState('')

//   const toggleInputType = () => {
//     setIsClose(prev => !prev)
//     setTimeout(() => {
//       setInputType(prevType => (prevType === 'password' ? 'text' : 'password'))
//     }, 125)
//   }

//   const handleSubmit = () => {
//     // Placeholder for the email generation logic
//     setGeneratedEmail(`Generated email for prompt: ${prompt}`)
//   }

//   return (
//     <Box mt={10} bgcolor={'pink'} p={10} className={styles.emailGeneratorForm}>
//       <div className={styles.inputContainer}>
//         <input
//           type={inputType}
//           value={prompt}
//           onChange={e => setPrompt(e.target.value)}
//           placeholder='Enter your prompt'
//           className={styles.input}
//         />
//         <svg
//           className={`${styles.svgIcon} ${isClose ? styles.close : ''}`}
//           viewBox='0 0 100 100'
//           onClick={toggleInputType}
//         >
//           <path
//             id='top-eye-part'
//             d={isClose ? 'M10,50 Q50,110 90,50' : 'M10,50 Q50,-10 90,50'}
//             fill='none'
//             strokeWidth='5'
//           ></path>
//           <path id='bottom-eye-part' d='M10,50 Q50,110 90,50' fill='none' strokeWidth='5'></path>
//           <circle cx='50' cy='50' r='10' fill='black'></circle>
//         </svg>
//       </div>
//       <button onClick={handleSubmit} className={styles.button}>
//         Submit
//       </button>
//       <textarea readOnly value={generatedEmail} className={styles.textarea}></textarea>
//     </Box>
//   )
// }

// export default EmailGeneratorForm
