// src/components/CampaignReviewForm.tsx

import React, { useState } from 'react'
import Router, { useRouter } from 'next/router'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import {
  Card,
  Typography,
  Button,
  Grid,
  Chip,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  OutlinedInput,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField
} from '@mui/material'
import { FaFlag } from 'react-icons/fa'
import { MdModeEdit, MdDelete, MdOutlineDragHandle, MdAdd } from 'react-icons/md'
import { createCampaign, updateCampaign } from 'src/services/campaign/campaign.service'

const allCountries = ['USA', 'Australia', 'Canada', 'UK', 'UAE', 'Germany']
const allJobTitles = ['Software Engineer', 'Product Owner', 'CEO', 'Product Manager']
const minEmployeeRanges = [0, 20, 50, 200, 500, 1000]
const maxEmployeeRanges = [10, 50, 200, 500, 1000, 1001]

const validationSchema = Yup.object({
  campaignName: Yup.string().required('Campaign Name is required'),
  selectedCountries: Yup.array().of(Yup.string()).min(1, 'Select at least one country'),
  selectedJobTitles: Yup.array().of(Yup.string()).min(1, 'Select at least one job title'),
  keywords: Yup.array().of(Yup.string()).min(1, 'Enter at least one keyword'),
  features: Yup.array().of(
    Yup.object({
      id: Yup.number().required(),
      description: Yup.string().required('Description is required')
    })
  ),
  painPoints: Yup.array().of(
    Yup.object({
      id: Yup.number().required(),
      description: Yup.string().required('Description is required')
    })
  ),
  proofPoints: Yup.array().of(
    Yup.object({
      id: Yup.number().required(),
      description: Yup.string().required('Description is required')
    })
  ),
  minEmployees: Yup.number().required('Select minimum employees range'),
  maxEmployees: Yup.number().required('Select maximum employees range'),
  productName: Yup.string().required('Product Name is required'),
  purpose: Yup.string().required('Purpose is required'),
  description: Yup.string().required('Description is required')
})

interface FormValues {
  campaignName: string
  selectedCountries: string[]
  selectedJobTitles: string[]
  keywords: string[]
  features: { id: number; description: string }[]
  painPoints: { id: number; description: string }[]
  proofPoints: { id: number; description: string }[]
  minEmployees: number
  maxEmployees: number
  productName: string
  purpose: string
  description: string
}

interface CampaignReviewFormProps {
  initialData?: any
  editable: boolean
  isCreating?: boolean
}

const CampaignReviewForm: React.FC<CampaignReviewFormProps> = ({ initialData, editable, isCreating }) => {
  const [editItem, setEditItem] = useState<{ id: number; description: string } | null>(null)
  const [editType, setEditType] = useState<'features' | 'painPoints' | 'proofPoints' | null>(null)
  const [newKeyword, setNewKeyword] = useState('')
  const router = useRouter()

  const formik = useFormik<FormValues>({
    initialValues: {
      campaignName: initialData?.product_service_name || '',
      selectedCountries: initialData?.search_parameters?.locations || [],
      selectedJobTitles: initialData?.job_titles || [],
      keywords: initialData?.search_parameters?.keywords || [],
      features:
        initialData?.key_features?.map((description: string, index: number) => ({ id: index + 1, description })) || [],
      painPoints:
        initialData?.pain_points?.map((description: string, index: number) => ({ id: index + 1, description })) || [],
      proofPoints:
        initialData?.proof_points?.map((description: string, index: number) => ({ id: index + 1, description })) || [],
      minEmployees: initialData?.search_parameters?.num_employees_range?.minimum || minEmployeeRanges[0],
      maxEmployees: initialData?.search_parameters?.num_employees_range?.maximum || maxEmployeeRanges[maxEmployeeRanges.length - 1],
      productName: initialData?.product_service_name || '',
      purpose: initialData?.purpose || '',
      description: initialData?.product_service_description || ''
    },
    validationSchema: validationSchema,
    onSubmit: values => {
      const payload = {
        name: values.campaignName,
        created_by: 1,
        organization_id: 1,
        campaign_details: {
          campaign_id: initialData?.campaign_id || 0,
          product_service_description: values.description,
          pain_points: values.painPoints.map(p => p.description),
          key_features: values.features.map(f => f.description),
          proof_points: values.proofPoints.map(p => p.description),
          purpose: values.purpose,
          product_service_name: values.productName,
          product_service: 'product',
          price_per_year_usd: 100,
          job_titles: values.selectedJobTitles,
          target_prev_leads: true,
          search_parameters: {
            keywords: values.keywords,
            locations: values.selectedCountries,
            num_employees_range: {
              minimum: values.minEmployees,
              maximum: values.maxEmployees
            },
            lead_per_company: 10
          }
        },
        campaign_settings: {
          email_send_time: '2023-07-11T10:00:00Z',
          timezone: 'UTC'
        }
      }

      if (isCreating) {
        createCampaign(payload).then(response => {
          console.log('Campaign created:', response)
        })
      } else {
        updateCampaign(initialData?.campaign_id, payload).then(response => {
          console.log('Campaign updated:', response)
        })
      }
      router.push("/campaign")
    }
  })

  const handleEdit = (id: number, description: string, type: 'features' | 'painPoints' | 'proofPoints') => {
    setEditItem({ id, description })
    setEditType(type)
  }

  const handleSaveEdit = () => {
    if (editItem && editType) {
      formik.setFieldValue(
        editType,
        (formik.values[editType] as { id: number; description: string }[]).map(item =>
          item.id === editItem.id ? { ...item, description: editItem.description } : item
        )
      )
      setEditItem(null)
      setEditType(null)
    }
  }

  const handleKeywordAdd = () => {
    if (newKeyword.trim() !== '') {
      formik.setFieldValue('keywords', [...formik.values.keywords, newKeyword.trim()])
      setNewKeyword('')
    }
  }

  const handleKeywordDelete = (keywordToDelete: string) => {
    formik.setFieldValue('keywords', formik.values.keywords.filter(keyword => keyword !== keywordToDelete))
  }

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label='Campaign Name'
            name='campaignName'
            value={formik.values.campaignName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            margin='normal'
            error={formik.touched.campaignName && Boolean(formik.errors.campaignName)}
            helperText={formik.touched.campaignName && (formik.errors.campaignName as string)}
            disabled={!editable}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label='Product Name'
            name='productName'
            value={formik.values.productName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            margin='normal'
            error={formik.touched.productName && Boolean(formik.errors.productName)}
            helperText={formik.touched.productName && (formik.errors.productName as string)}
            disabled={!editable}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label='Purpose'
            name='purpose'
            value={formik.values.purpose}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            margin='normal'
            error={formik.touched.purpose && Boolean(formik.errors.purpose)}
            helperText={formik.touched.purpose && (formik.errors.purpose as string)}
            disabled={!editable}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label='Description'
            name='description'
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            margin='normal'
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={formik.touched.description && (formik.errors.description as string)}
            disabled={!editable}
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant='h6'>Countries</Typography>
          <FormControl fullWidth margin='normal'>
            <InputLabel>Add Country</InputLabel>
            <Select
              multiple
              name='selectedCountries'
              value={formik.values.selectedCountries}
              onChange={formik.handleChange}
              input={<OutlinedInput label='Add Country' />}
              disabled={!editable}
            >
              {allCountries.map(country => (
                <MenuItem key={country} value={country}>
                  {country}
                </MenuItem>
              ))}
            </Select>
            {formik.touched.selectedCountries && formik.errors.selectedCountries && (
              <Typography color='error'>{formik.errors.selectedCountries as string}</Typography>
            )}
          </FormControl>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {formik.values.selectedCountries.map(country => (
              <Chip
                key={country}
                label={country}
                onDelete={() =>
                  formik.setFieldValue(
                    'selectedCountries',
                    formik.values.selectedCountries.filter(item => item !== country)
                  )
                }
                avatar={<FaFlag />}
                disabled={!editable}
              />
            ))}
          </div>
        </Grid>

        <Grid item xs={12}>
          <Typography variant='h6'>Job Titles</Typography>
          <FormControl fullWidth margin='normal'>
            <InputLabel>Add Job Title</InputLabel>
            <Select
              multiple
              name='selectedJobTitles'
              value={formik.values.selectedJobTitles}
              onChange={formik.handleChange}
              input={<OutlinedInput label='Add Job Title' />}
              disabled={!editable}
            >
              {allJobTitles.map(title => (
                <MenuItem key={title} value={title}>
                  {title}
                </MenuItem>
              ))}
            </Select>
            {formik.touched.selectedJobTitles && formik.errors.selectedJobTitles && (
              <Typography color='error'>{formik.errors.selectedJobTitles as string}</Typography>
            )}
          </FormControl>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {formik.values.selectedJobTitles.map(title => (
              <Chip
                key={title}
                label={title}
                onDelete={() =>
                  formik.setFieldValue(
                    'selectedJobTitles',
                    formik.values.selectedJobTitles.filter(item => item !== title)
                  )
                }
                disabled={!editable}
              />
            ))}
          </div>
        </Grid>

        <Grid item xs={12}>
          <Typography variant='h6'>Keywords</Typography>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <TextField
              fullWidth
              label='Add Keyword'
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              disabled={!editable}
              margin='normal'
            />
            <Button
              variant='contained'
              color='primary'
              onClick={handleKeywordAdd}
              disabled={!editable}
              style={{ marginLeft: '10px', height: '56px' }}
            >
              Add Keyword
            </Button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {formik.values.keywords.map((keyword, index) => (
              <Chip
                key={index}
                label={keyword}
                onDelete={() => handleKeywordDelete(keyword)}
                disabled={!editable}
              />
            ))}
          </div>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography variant='h6'>Minimum Employees</Typography>
          <FormControl fullWidth margin='normal'>
            <InputLabel>Select Minimum Employees</InputLabel>
            <Select
              name='minEmployees'
              value={formik.values.minEmployees}
              onChange={formik.handleChange}
              input={<OutlinedInput label='Select Minimum Employees' />}
              disabled={!editable}
            >
              {minEmployeeRanges.map(range => (
                <MenuItem key={range} value={range}>
                  {range}
                </MenuItem>
              ))}
            </Select>
            {formik.touched.minEmployees && formik.errors.minEmployees && (
              <Typography color='error'>{formik.errors.minEmployees as string}</Typography>
            )}
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography variant='h6'>Maximum Employees</Typography>
          <FormControl fullWidth margin='normal'>
            <InputLabel>Select Maximum Employees</InputLabel>
            <Select
              name='maxEmployees'
              value={formik.values.maxEmployees}
              onChange={formik.handleChange}
              input={<OutlinedInput label='Select Maximum Employees' />}
              disabled={!editable}
            >
              {maxEmployeeRanges.map(range => (
                <MenuItem key={range} value={range}>
                  {range}
                </MenuItem>
              ))}
            </Select>
            {formik.touched.maxEmployees && formik.errors.maxEmployees && (
              <Typography color='error'>{formik.errors.maxEmployees as string}</Typography>
            )}
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <Typography variant='h6'>Features</Typography>
          <div>
            {formik.values.features.map((feature, index) => (
              <Card
                key={feature.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  marginBottom: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <MdOutlineDragHandle style={{ marginRight: '10px' }} />
                  <div>
                    <Typography variant='body2'>{feature.description}</Typography>
                  </div>
                </div>
                {editable && (
                  <div>
                    <IconButton onClick={() => handleEdit(feature.id, feature.description, 'features')}>
                      <MdModeEdit />
                    </IconButton>
                    <IconButton
                      onClick={() =>
                        formik.setFieldValue(
                          'features',
                          formik.values.features.filter((_, i) => i !== index)
                        )
                      }
                    >
                      <MdDelete />
                    </IconButton>
                  </div>
                )}
              </Card>
            ))}
            {editable && (
              <Button
                startIcon={<MdAdd />}
                onClick={() =>
                  formik.setFieldValue('features', [
                    ...formik.values.features,
                    {
                      id: formik.values.features.length + 1,
                      description: 'New feature description'
                    }
                  ])
                }
              >
                Add Feature
              </Button>
            )}
          </div>
        </Grid>

        <Grid item xs={12}>
          <Typography variant='h6'>Pain Points</Typography>
          <div>
            {formik.values.painPoints.map((painPoint, index) => (
              <Card
                key={painPoint.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  marginBottom: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <MdOutlineDragHandle style={{ marginRight: '10px' }} />
                  <div>
                    <Typography variant='body2'>{painPoint.description}</Typography>
                  </div>
                </div>
                {editable && (
                  <div>
                    <IconButton onClick={() => handleEdit(painPoint.id, painPoint.description, 'painPoints')}>
                      <MdModeEdit />
                    </IconButton>
                    <IconButton
                      onClick={() =>
                        formik.setFieldValue(
                          'painPoints',
                          formik.values.painPoints.filter((_, i) => i !== index)
                        )
                      }
                    >
                      <MdDelete />
                    </IconButton>
                  </div>
                )}
              </Card>
            ))}
            {editable && (
              <Button
                startIcon={<MdAdd />}
                onClick={() =>
                  formik.setFieldValue('painPoints', [
                    ...formik.values.painPoints,
                    {
                      id: formik.values.painPoints.length + 1,
                      description: 'New pain point description'
                    }
                  ])
                }
              >
                Add Pain Point
              </Button>
            )}
          </div>
        </Grid>

        <Grid item xs={12}>
          <Typography variant='h6'>Proof Points</Typography>
          <div>
            {formik.values.proofPoints.map((proofPoint, index) => (
              <Card
                key={proofPoint.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  marginBottom: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <MdOutlineDragHandle style={{ marginRight: '10px' }} />
                  <div>
                    <Typography variant='body2'>{proofPoint.description}</Typography>
                  </div>
                </div>
                {editable && (
                  <div>
                    <IconButton onClick={() => handleEdit(proofPoint.id, proofPoint.description, 'proofPoints')}>
                      <MdModeEdit />
                    </IconButton>
                    <IconButton
                      onClick={() =>
                        formik.setFieldValue(
                          'proofPoints',
                          formik.values.proofPoints.filter((_, i) => i !== index)
                        )
                      }
                    >
                      <MdDelete />
                    </IconButton>
                  </div>
                )}
              </Card>
            ))}
            {editable && (
              <Button
                startIcon={<MdAdd />}
                onClick={() =>
                  formik.setFieldValue('proofPoints', [
                    ...formik.values.proofPoints,
                    {
                      id: formik.values.proofPoints.length + 1,
                      description: 'New proof point description'
                    }
                  ])
                }
              >
                Add Proof Point
              </Button>
            )}
          </div>
        </Grid>

        <Grid item xs={12}>
          <Button type='submit' variant='contained' color='primary' fullWidth>
            {isCreating ? 'Submit' : 'Edit'}
          </Button>
        </Grid>
      </Grid>

      {editItem && (
        <Dialog
          open={true}
          onClose={() => {
            setEditItem(null)
            setEditType(null)
          }}
          PaperProps={{
            style: {
              minWidth: '300px'
            }
          }}
        >
          <DialogTitle>
            Edit {editType === 'features' ? 'Feature' : editType === 'painPoints' ? 'Pain Point' : 'Proof Point'}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin='dense'
              label='Description'
              multiline
              rows={2}
              fullWidth
              value={editItem.description}
              onChange={e => setEditItem({ ...editItem, description: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setEditItem(null)
                setEditType(null)
              }}
              color='primary'
            >
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} color='primary'>
              Save
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </form>
  )
}

export default CampaignReviewForm
