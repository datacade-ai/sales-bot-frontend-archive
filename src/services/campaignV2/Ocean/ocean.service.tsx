import { postRequest } from '../../../services/axiosWrapper'

const getSampleLeads = async (finalFilter: any) => {
  try {
    // const response = await postRequest('/content/search-sample-leads', finalFilter)
    const response = await postRequest('/leads/sample', finalFilter)
    console.log(response, 'response from ocean')
    return response
  } catch (error) {
    console.log(error)
    throw error
  }
}

export default getSampleLeads
