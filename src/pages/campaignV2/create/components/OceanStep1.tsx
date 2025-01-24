import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { useTheme } from '@mui/material'
import { motion } from 'framer-motion'

import { Step1Validation, validateStep1, ValidationError } from 'src/utils/formValidation'
import FullForm from './oceanStep1/components/FullForm'

// Options
export const fundingStageOptions = [
  'Pre-Seed',
  'Seed',
  'Series A',
  'Series B',
  'Series C',
  'Series D+',
  'IPO',
  'Public',
  'Bootstrapped',
  'Private Equity'
]

interface Step1Props {
  campaignData: any
  onUpdate: (data: Partial<any>) => void
  onNext?: () => void
  moveToNext?: (value: boolean) => void
}

const OceanStep1 = forwardRef<{ validateForm: () => boolean; updateFields: (data: any) => void }, Step1Props>(
  ({ campaignData, onUpdate, moveToNext }, ref) => {
    const theme = useTheme()

    const [campaignName, setCampaignName] = useState<string>(campaignData.campaign.name || '')
    const [productService, setProductService] = useState<'product' | 'service'>(
      campaignData.campaignDetails.productService || 'product'
    )
    const [customerDescriptions, setCustomerDescriptions] = useState<string[]>(
      campaignData.searchParameters.keywords || []
    )

    const [revenueRange, setRevenueRange] = useState<[number, number]>(
      campaignData.searchParameters.revenueRange || [10, 50]
    )
    const [targetCountries, setTargetCountries] = useState<string[]>(campaignData.searchParameters.locations || [])
    const [showAdvanced, setShowAdvanced] = useState(false)
    const [currentSection, setCurrentSection] = useState<string>('Target Companies')
    const [targetCompanyProductService, setTargetCompanyProductService] = useState<'product' | 'service'>(
      campaignData.campaignDetails.targetCompanyProductService || 'product'
    )
    const [industries, setIndustries] = useState<string[]>(campaignData.searchParameters.industries || [])
    const [keywords, setKeywords] = useState<string[]>(campaignData.searchParameters.keywords || [])
    const [fundingStages, setFundingStages] = useState<string[]>(campaignData.searchParameters.fundingStages || [])
    const personasRef = useRef<HTMLDivElement>(null)
    const advancedRef = useRef<HTMLDivElement>(null)

    const [employeeRangeValues, setEmployeeRangeValues] = useState<number[]>([
      campaignData.searchParameters?.numEmployeesRange?.minimum || 1,
      campaignData.searchParameters?.numEmployeesRange?.maximum || 5000
    ])

    const [errors, setErrors] = useState<ValidationError[]>([])
    const [showErrors, setShowErrors] = useState(false)

    // Add ref for the error message
    const errorRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
      const handleScroll = () => {
        const scrollPosition = window.scrollY
        if (advancedRef.current && scrollPosition >= advancedRef.current.offsetTop - 100) {
          setCurrentSection('Advanced')
        } else if (personasRef.current && scrollPosition >= personasRef.current.offsetTop - 100) {
          setCurrentSection('Personas')
        } else {
          setCurrentSection('Target Companies')
        }
      }

      window.addEventListener('scroll', handleScroll)
      return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const validateForm = (): boolean => {
      const validationData: Step1Validation = {
        targetCompanyProductService,
        employeeRange: {
          min: employeeRangeValues[0],
          max: employeeRangeValues[1]
        },
        targetCountries,
        industries,
        keywords,
        revenueRange: {
          min: revenueRange[0],
          max: revenueRange[1]
        },
        fundingStages,
        productService,
        customerDescriptions
      }

      const validationErrors = validateStep1(validationData)
      setErrors(validationErrors)
      setShowErrors(validationErrors.length > 0)

      console.log('Validation Data:', validationData)
      console.log('Validation Errors:', validationErrors)

      if (validationErrors.length > 0) {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }

      return validationErrors.length === 0
    }

    useImperativeHandle(ref, () => ({
      validateForm: () => {
        const validationData: Step1Validation = {
          targetCompanyProductService,
          employeeRange: {
            min: employeeRangeValues[0],
            max: employeeRangeValues[1]
          },
          targetCountries,
          industries,
          keywords,
          revenueRange: {
            min: revenueRange[0],
            max: revenueRange[1]
          },
          fundingStages,
          productService,
          customerDescriptions: []
        }

        const validationErrors = validateStep1(validationData)
        setErrors(validationErrors)
        setShowErrors(true) // Always show validation state

        // Debug logging
        console.log('Step1 Validation Data:', validationData)
        console.log('Step1 Validation Errors:', validationErrors)

        return validationErrors.length > 0 // Return true if there are errors
      },
      updateFields: (data: any) => {
        if (!data) return

        // Update all fields from draft
        if (data.campaignDetails) {
          if (data.campaignDetails.productService) {
            setProductService(data.campaignDetails.productService)
          }
          if (data.campaignDetails.targetCompanyProductService) {
            setTargetCompanyProductService(data.campaignDetails.targetCompanyProductService)
          }
        }

        if (data.searchParameters) {
          if (Array.isArray(data.searchParameters.industries)) {
            setIndustries(data.searchParameters.industries)
          }
          if (Array.isArray(data.searchParameters.keywords)) {
            setKeywords(data.searchParameters.keywords)
          }
          if (Array.isArray(data.searchParameters.locations)) {
            setTargetCountries(data.searchParameters.locations)
          }
          if (data.searchParameters.numEmployeesRange) {
            setEmployeeRangeValues([
              data.searchParameters.numEmployeesRange.minimum || 1,
              data.searchParameters.numEmployeesRange.maximum || 5000
            ])
          }
          if (data.searchParameters.revenueRange) {
            setRevenueRange([
              data.searchParameters.revenueRange.min || 0,
              data.searchParameters.revenueRange.max || 100
            ])
          }
          if (Array.isArray(data.searchParameters.fundingStages)) {
            setFundingStages(data.searchParameters.fundingStages)
          }
        }

        // Delay validation to ensure state updates are complete
        setTimeout(() => {
          validateForm()
        }, 100)
      }
    }))

    useEffect(() => {
      if (showErrors) {
        validateForm()
      }

      onUpdate({
        campaign: {
          name: campaignName
        },
        campaignDetails: {
          productService,
          targetCompanyProductService
        },
        searchParameters: {
          industries,
          keywords,
          locations: targetCountries,
          numEmployeesRange: {
            minimum: employeeRangeValues[0],
            maximum: employeeRangeValues[1]
          },
          revenueRange: {
            min: revenueRange[0],
            max: revenueRange[1]
          },
          fundingStages
        }
      })
    }, [
      campaignName,
      productService,
      targetCompanyProductService,

      industries,
      keywords,
      targetCountries,
      employeeRangeValues,
      revenueRange,
      fundingStages
    ])

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <FullForm campaignData={campaignData} onUpdate={onUpdate} moveToNext={moveToNext} />
      </motion.div>
    )
  }
)

OceanStep1.displayName = 'OceanStep1'

export default OceanStep1
