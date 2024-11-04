import * as Yup from 'yup'

export const personalInfoValidationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  phone: Yup.string().required('Phone number is required'),
  designation: Yup.string().required('Designation is required'),
  department: Yup.object().nullable().shape({
    id: Yup.string().required('Department ID is required'),
    label: Yup.string().required('Department label is required')
  }).required('Department is required'),
  linkedIn: Yup.string().required('LinkedIn URL is required')
})

export const accountDetailsValidationSchema = Yup.object().shape({
  domain: Yup.string()
    .required('Domain is required')
    .matches(
      /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/,
      'Invalid domain format'
    ),
  businessName: Yup.string()
    .required('Business name is required')
    .min(2, 'Business name must be at least 2 characters'),
  companyLegalName: Yup.string()
    .required('Company legal name is required'),
  country: Yup.string().required('Country is required'),
  zipCode: Yup.string()
    .required('Zip code is required'),
  linkedInPage: Yup.string()
    .required('Company LinkedIn page is required')
    .matches(
      /^(https?:\/\/)?(www\.)?linkedin\.com\/.*$/,
      'Must be a valid LinkedIn URL'
    ),
  companySize: Yup.string()
    .required('Company size is required'),
  revenueRange: Yup.string()
    .required('Revenue range is required'),
  companyDescription: Yup.string()
    .required('Company description is required')
    .min(20, 'Description must be at least 20 characters')
}) 