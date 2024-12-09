import * as Yup from 'yup'

export const step1ValidationSchema = Yup.object().shape({
  campaign: Yup.object().shape({
    name: Yup.string().required('Campaign Name is required')
  }),
  campaignDetails: Yup.object().shape({
    productService: Yup.string()
      .oneOf(['product', 'service'], 'Please select either Product or Service')
      .required('Please select either Product or Service'),
    targetCompanyProductService: Yup.string()
      .oneOf(['product', 'service'], 'Please select either Product or Service for target companies')
      .required('Please select either Product or Service for target companies'),
    personas: Yup.array()
      .of(
        Yup.object().shape({
          title: Yup.string().required('Persona title is required'),
          jobFunction: Yup.array().of(Yup.string()).min(1, 'Please select at least one job function'),
          seniority: Yup.array().of(Yup.string()).min(1, 'Please select at least one seniority level')
        })
      )
      .min(1, 'Please add at least one persona')
      .required('At least one persona is required'),
    productServiceName: Yup.string().required('Product/Service Name is required')
  }),
  searchParameters: Yup.object().shape({
    keywords: Yup.array()
      .of(Yup.string())
      .min(3, 'Please enter at least 3 keywords describing your customers')
      .required('Please enter keywords describing your customers'),
    revenueRange: Yup.array()
      .of(Yup.string())
      .min(2, 'Please specify both minimum and maximum revenue')
      .max(2, 'Please specify both minimum and maximum revenue')
      .required('Revenue range is required'),
    locations: Yup.array()
      .of(Yup.string())
      .min(1, 'Please select at least one geographical location')
      .required('Please select at least one geographical location')
  })
})

// You can add more schemas for other steps here
export default step1ValidationSchema
