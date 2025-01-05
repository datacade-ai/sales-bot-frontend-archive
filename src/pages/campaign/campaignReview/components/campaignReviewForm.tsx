import React, { useState } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import {
  Card,
  Typography,
  Button,
  Grid,
  Chip,
  TextField,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Autocomplete
} from '@mui/material'
import { MdModeEdit, MdDelete, MdOutlineDragHandle, MdAdd } from 'react-icons/md'
import { createCampaign } from 'src/services/campaign/campaign.service'
import { useRouter } from 'next/router'
import { allCountries } from '../../../../utils/countries'

// Example list of countries

const minEmployeeRanges = [0, 20, 50, 200, 500, 1000]
const maxEmployeeRanges = [10, 50, 200, 500, 1000, 1001]

const validationSchema = Yup.object({
  campaignName: Yup.string().required('Campaign Name is required'),
  selectedCountries: Yup.array().of(Yup.string()).min(1, 'Select at least one country'),
  selectedJobTitles: Yup.array().of(Yup.string()).min(1, 'Enter at least one job title'),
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
  const [newJobTitle, setNewJobTitle] = useState('')
  const router = useRouter()

  const formik = useFormik<FormValues>({
    initialValues: {
      campaignName: initialData?.campaign?.name || '',
      selectedCountries: initialData?.searchParameters?.locations || [],
      selectedJobTitles: initialData?.campaignDetails?.jobTitles || [],
      keywords: initialData?.searchParameters?.keywords || [],
      features:
        initialData?.campaignDetails?.keyFeatures?.map((description: string, index: number) => ({
          id: index + 1,
          description
        })) || [],
      painPoints:
        initialData?.campaignDetails?.painPoints?.map((description: string, index: number) => ({
          id: index + 1,
          description
        })) || [],
      proofPoints:
        initialData?.campaignDetails?.proofPoints?.map((description: string, index: number) => ({
          id: index + 1,
          description
        })) || [],
      minEmployees: initialData?.searchParameters?.numEmployeesRange?.minimum || minEmployeeRanges[0],
      maxEmployees:
        initialData?.searchParameters?.numEmployeesRange?.maximum || maxEmployeeRanges[maxEmployeeRanges.length - 1],
      productName: initialData?.campaignDetails?.productServiceName || '',
      purpose: initialData?.campaignDetails?.purpose || '',
      description: initialData?.campaignDetails?.productServiceDescription || ''
    },
    validationSchema: validationSchema,
    onSubmit: values => {
      const payload = {
        campaign: {
          name: values.campaignName
        },
        campaignDetails: {
          productServiceDescription: values.description,
          purpose: values.purpose,
          productServiceName: values.productName,
          productService: 'product',
          pricePerYearUSD: 100,
          jobTitles: values.selectedJobTitles,
          painPoints: values.painPoints.map(p => p.description),
          keyFeatures: values.features.map(f => f.description),
          proofPoints: values.proofPoints.map(p => p.description)
        },
        campaignSettings: {
          emailSendTime: '2023-07-11T10:00:00Z',
          timezone: 'UTC'
        },
        searchParameters: {
          keywords: values.keywords,
          locations: values.selectedCountries,
          leadPerCompany: 2,
          numEmployeesRange: {
            minimum: values.minEmployees,
            maximum: values.maxEmployees
          }
        }
      }

      if (isCreating) {
        createCampaign(payload).then(response => {
          console.log('Campaign created:', response)
        })
      } else {
        // updateCampaign(initialData?.campaign?.id, payload).then(response => {
        //   console.log('Campaign updated:', response)
        // })
      }

      router.push('/campaign')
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

  const handleJobTitleAdd = () => {
    if (newJobTitle.trim() !== '') {
      formik.setFieldValue('selectedJobTitles', [...formik.values.selectedJobTitles, newJobTitle.trim()])
      setNewJobTitle('')
    }
  }

  const handleKeywordDelete = (keywordToDelete: string) => {
    formik.setFieldValue(
      'keywords',
      formik.values.keywords.filter(keyword => keyword !== keywordToDelete)
    )
  }

  const handleJobTitleDelete = (jobTitleToDelete: string) => {
    formik.setFieldValue(
      'selectedJobTitles',
      formik.values.selectedJobTitles.filter(jobTitle => jobTitle !== jobTitleToDelete)
    )
  }

  const handleKeyDown = (e: React.KeyboardEvent, type: 'keyword' | 'jobTitle') => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (type === 'keyword') {
        handleKeywordAdd()
      } else if (type === 'jobTitle') {
        handleJobTitleAdd()
      }
    }
  }

  return (
    <form onSubmit={formik.handleSubmit}>
      <Grid container spacing={2}>
        {/* Campaign Name */}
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

        {/* Product Name */}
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

        {/* Purpose */}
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

        {/* Description */}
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

        {/* Countries */}
        <Grid item xs={12}>
          <Autocomplete
            multiple
            id='selectedCountries'
            options={allCountries}
            value={formik.values.selectedCountries}
            onChange={(event, newValue) => {
              formik.setFieldValue('selectedCountries', newValue)
            }}
            filterSelectedOptions
            renderInput={params => (
              <TextField {...params} variant='outlined' label='Select Countries' placeholder='Add country' />
            )}
            disabled={!editable}
          />
          {formik.touched.selectedCountries && formik.errors.selectedCountries && (
            <Typography color='error'>{formik.errors.selectedCountries as string}</Typography>
          )}
        </Grid>

        {/* Job Titles */}
        <Grid item xs={12}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <TextField
              fullWidth
              label='Add Job Title'
              value={newJobTitle}
              onChange={e => setNewJobTitle(e.target.value)}
              onKeyDown={e => handleKeyDown(e, 'jobTitle')}
              disabled={!editable}
              margin='normal'
            />
            <Button
              variant='contained'
              color='primary'
              onClick={handleJobTitleAdd}
              disabled={!editable}
              style={{ marginLeft: '10px', height: '56px' }}
            >
              Add Job Title
            </Button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {formik.values.selectedJobTitles.map((title, index) => (
              <Chip key={index} label={title} onDelete={() => handleJobTitleDelete(title)} disabled={!editable} />
            ))}
          </div>
        </Grid>

        {/* Keywords */}
        <Grid item xs={12}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <TextField
              fullWidth
              label='Add Keyword'
              value={newKeyword}
              onChange={e => setNewKeyword(e.target.value)}
              onKeyDown={e => handleKeyDown(e, 'keyword')}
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
              <Chip key={index} label={keyword} onDelete={() => handleKeywordDelete(keyword)} disabled={!editable} />
            ))}
          </div>
        </Grid>

        {/* Min Employees */}
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            select
            label='Select Minimum Employees'
            name='minEmployees'
            value={formik.values.minEmployees}
            onChange={formik.handleChange}
            margin='normal'
            SelectProps={{
              native: true
            }}
            disabled={!editable}
            error={formik.touched.minEmployees && Boolean(formik.errors.minEmployees)}
            helperText={formik.touched.minEmployees && (formik.errors.minEmployees as string)}
          >
            {minEmployeeRanges.map(range => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </TextField>
        </Grid>

        {/* Max Employees */}
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            select
            label='Select Maximum Employees'
            name='maxEmployees'
            value={formik.values.maxEmployees}
            onChange={formik.handleChange}
            margin='normal'
            SelectProps={{
              native: true
            }}
            disabled={!editable}
            error={formik.touched.maxEmployees && Boolean(formik.errors.maxEmployees)}
            helperText={formik.touched.maxEmployees && (formik.errors.maxEmployees as string)}
          >
            {maxEmployeeRanges.map(range => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </TextField>
        </Grid>

        {/* Features */}
        <Grid item xs={12}>
          <Typography variant='h6'>Features</Typography>
          {formik.values.features.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <IconButton
                color='primary'
                onClick={() =>
                  formik.setFieldValue('features', [...formik.values.features, { id: Date.now(), description: '' }])
                }
                disabled={!editable}
              >
                <MdAdd />
              </IconButton>
            </div>
          ) : (
            formik.values.features.map((feature, index) => (
              <div key={feature.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <TextField
                  fullWidth
                  label={`Feature ${index + 1}`}
                  value={feature.description}
                  onChange={e => {
                    const newFeatures = [...formik.values.features]
                    newFeatures[index].description = e.target.value
                    formik.setFieldValue('features', newFeatures)
                  }}
                  margin='normal'
                  disabled={!editable}
                />
                <IconButton
                  color='primary'
                  onClick={() =>
                    formik.setFieldValue('features', [...formik.values.features, { id: Date.now(), description: '' }])
                  }
                  disabled={!editable}
                >
                  <MdAdd />
                </IconButton>
                <IconButton
                  onClick={() => {
                    const newFeatures = formik.values.features.filter(f => f.id !== feature.id)
                    formik.setFieldValue('features', newFeatures)
                  }}
                  disabled={!editable}
                >
                  <MdDelete />
                </IconButton>
              </div>
            ))
          )}
        </Grid>

        {/* Pain Points */}
        <Grid item xs={12}>
          <Typography variant='h6'>Pain Points</Typography>
          {formik.values.painPoints.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <IconButton
                color='primary'
                onClick={() =>
                  formik.setFieldValue('painPoints', [...formik.values.painPoints, { id: Date.now(), description: '' }])
                }
                disabled={!editable}
              >
                <MdAdd />
              </IconButton>
            </div>
          ) : (
            formik.values.painPoints.map((painPoint, index) => (
              <div key={painPoint.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <TextField
                  fullWidth
                  label={`Pain Point ${index + 1}`}
                  value={painPoint.description}
                  onChange={e => {
                    const newPainPoints = [...formik.values.painPoints]
                    newPainPoints[index].description = e.target.value
                    formik.setFieldValue('painPoints', newPainPoints)
                  }}
                  margin='normal'
                  disabled={!editable}
                />
                <IconButton
                  color='primary'
                  onClick={() =>
                    formik.setFieldValue('painPoints', [
                      ...formik.values.painPoints,
                      { id: Date.now(), description: '' }
                    ])
                  }
                  disabled={!editable}
                >
                  <MdAdd />
                </IconButton>
                <IconButton
                  onClick={() => {
                    const newPainPoints = formik.values.painPoints.filter(p => p.id !== painPoint.id)
                    formik.setFieldValue('painPoints', newPainPoints)
                  }}
                  disabled={!editable}
                >
                  <MdDelete />
                </IconButton>
              </div>
            ))
          )}
        </Grid>

        {/* Proof Points */}
        <Grid item xs={12}>
          <Typography variant='h6'>Proof Points</Typography>
          {formik.values.proofPoints.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <IconButton
                color='primary'
                onClick={() =>
                  formik.setFieldValue('proofPoints', [
                    ...formik.values.proofPoints,
                    { id: Date.now(), description: '' }
                  ])
                }
                disabled={!editable}
              >
                <MdAdd />
              </IconButton>
            </div>
          ) : (
            formik.values.proofPoints.map((proofPoint, index) => (
              <div key={proofPoint.id} style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <TextField
                  fullWidth
                  label={`Proof Point ${index + 1}`}
                  value={proofPoint.description}
                  onChange={e => {
                    const newProofPoints = [...formik.values.proofPoints]
                    newProofPoints[index].description = e.target.value
                    formik.setFieldValue('proofPoints', newProofPoints)
                  }}
                  margin='normal'
                  disabled={!editable}
                />
                <IconButton
                  color='primary'
                  onClick={() =>
                    formik.setFieldValue('proofPoints', [
                      ...formik.values.proofPoints,
                      { id: Date.now(), description: '' }
                    ])
                  }
                  disabled={!editable}
                >
                  <MdAdd />
                </IconButton>
                <IconButton
                  onClick={() => {
                    const newProofPoints = formik.values.proofPoints.filter(p => p.id !== proofPoint.id)
                    formik.setFieldValue('proofPoints', newProofPoints)
                  }}
                  disabled={!editable}
                >
                  <MdDelete />
                </IconButton>
              </div>
            ))
          )}
        </Grid>

        {/* Submit Button */}
        <Grid item xs={12}>
          <Button type='submit' variant='contained' color='primary' fullWidth>
            {isCreating ? 'Submit' : 'Edit'}
          </Button>
        </Grid>
      </Grid>

      {/* Edit Dialog */}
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
