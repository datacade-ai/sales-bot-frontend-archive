import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Divider, Typography, Autocomplete, TextField } from '@mui/material'
import optionsData from './options.json'

export default function ReactHookFormMini() {
  const { register, handleSubmit } = useForm()
  const [formData, setFormData] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedTechnology, setSelectedTechnology] = useState<string | null>(null)

  const onSubmit = (data: any) => {
    setFormData(data)
  }

  // Group technologies by category using the imported JSON data
  const groupedTechnologies = optionsData.technologies.reduce((acc: { [key: string]: string[] }, curr) => {
    curr.categories.forEach(category => {
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(curr.name)
    })
    console.log('acc', acc)
    return acc
  }, {})

  // console.log('groupedTechnologies', groupedTechnologies)

  // Get array of categories for first dropdown
  const categories = Object.keys(groupedTechnologies)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 0, m: 0 }}>
      <Typography variant='h6'>Technologies</Typography>
      <Divider sx={{ my: 2 }} />

      {/* Category Dropdown */}
      <Autocomplete
        options={categories}
        value={selectedCategory}
        onChange={(_, newValue) => {
          setSelectedCategory(newValue)
          setSelectedTechnology(null) // Reset technology when category changes
        }}
        renderInput={params => <TextField {...params} label='Select Category' variant='outlined' />}
      />

      {/* Technologies Dropdown - Only show when category is selected */}
      {selectedCategory && (
        <Autocomplete
          options={groupedTechnologies[selectedCategory]}
          value={selectedTechnology}
          onChange={(_, newValue) => setSelectedTechnology(newValue)}
          renderInput={params => <TextField {...params} label='Select Technology' variant='outlined' />}
        />
      )}
    </Box>
  )
}
