import React, { useState } from 'react'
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
const allSectors = ['IT']

const validationSchema = Yup.object({
  campaignName: Yup.string().required('Campaign Name is required'),
  selectedCountries: Yup.array().of(Yup.string()).min(1, 'Select at least one country'),
  selectedJobTitles: Yup.array().of(Yup.string()).min(1, 'Select at least one job title'),
  selectedSectors: Yup.array().of(Yup.string()).min(1, 'Select at least one sector'),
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
  )
})

interface FormValues {
  campaignName: string
  selectedCountries: string[]
  selectedJobTitles: string[]
  selectedSectors: string[]
  features: { id: number; description: string }[]
  painPoints: { id: number; description: string }[]
  proofPoints: { id: number; description: string }[]
}

interface CampaignReviewFormProps {
  initialData?: any
  editable: boolean
  isCreating: boolean
}

const CampaignReviewForm: React.FC<CampaignReviewFormProps> = ({ initialData, editable, isCreating }) => {
  const [editItem, setEditItem] = useState<{ id: number; description: string } | null>(null)
  const [editType, setEditType] = useState<'features' | 'painPoints' | 'proofPoints' | null>(null)

  const formik = useFormik<FormValues>({
    initialValues: {
      campaignName: initialData?.product_service_name || '',
      selectedCountries: initialData?.search_parameters?.locations || [],
      selectedJobTitles: initialData?.job_titles || [],
      selectedSectors: [],
      features:
        initialData?.key_features?.map((description: string, index: number) => ({ id: index + 1, description })) || [],
      painPoints:
        initialData?.pain_points?.map((description: string, index: number) => ({ id: index + 1, description })) || [],
      proofPoints:
        initialData?.proof_points?.map((description: string, index: number) => ({ id: index + 1, description })) || []
    },
    validationSchema: validationSchema,
    onSubmit: values => {
      const payload = {
        name: values.campaignName,
        created_by: 1,
        organization_id: 1,
        campaign_details: {
          campaign_id: initialData?.campaign_id || 0,
          product_service_description: 'Description',
          pain_points: values.painPoints.map(p => p.description),
          key_features: values.features.map(f => f.description),
          proof_points: values.proofPoints.map(p => p.description),
          purpose: 'Purpose',
          product_service_name: 'Product Name',
          product_service: 'product',
          price_per_year_usd: 100,
          job_titles: values.selectedJobTitles,
          target_prev_leads: true,
          search_parameters: {
            keywords: ['keyword1', 'keyword2'],
            locations: values.selectedCountries,
            num_employees_range: {
              minimum: 0,
              maximum: 100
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
          <Typography variant='h6'>Sectors</Typography>
          <FormControl fullWidth margin='normal'>
            <InputLabel>Add Sector</InputLabel>
            <Select
              multiple
              name='selectedSectors'
              value={formik.values.selectedSectors}
              onChange={formik.handleChange}
              input={<OutlinedInput label='Add Sector' />}
              disabled={!editable}
            >
              {allSectors.map(sector => (
                <MenuItem key={sector} value={sector}>
                  {sector}
                </MenuItem>
              ))}
            </Select>
            {formik.touched.selectedSectors && formik.errors.selectedSectors && (
              <Typography color='error'>{formik.errors.selectedSectors as string}</Typography>
            )}
          </FormControl>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {formik.values.selectedSectors.map(sector => (
              <Chip
                key={sector}
                label={sector}
                onDelete={() =>
                  formik.setFieldValue(
                    'selectedSectors',
                    formik.values.selectedSectors.filter(item => item !== sector)
                  )
                }
                disabled={!editable}
              />
            ))}
          </div>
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
