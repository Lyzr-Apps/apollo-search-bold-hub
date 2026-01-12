import { useState } from 'react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Search,
  Loader2,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Copy,
  CheckCircle2,
  XCircle,
  LinkedinIcon,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent ID from PRD
const AGENT_ID = "6965411953963ad1e1150f03"

// TypeScript interfaces from actual_test_response
interface SearchCriteria {
  person_name: string | null
  company_name: string | null
  job_title: string | null
  industry: string | null
  location: string | null
}

interface Lead {
  id?: string
  name?: string
  first_name?: string
  last_name?: string
  title?: string
  company?: string
  email?: string
  phone?: string
  linkedin_url?: string
  location?: string
  industry?: string
  company_size?: string
  seniority?: string
}

interface AgentResult {
  leads: Lead[]
  total_results: number
  search_criteria: SearchCriteria
}

interface AgentResponse {
  status: 'success' | 'error'
  result: AgentResult
  message?: string
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

// Industry options
const INDUSTRIES = [
  'Technology',
  'SaaS',
  'Finance',
  'Healthcare',
  'Retail',
  'Manufacturing',
  'Real Estate',
  'Education',
  'Consulting',
  'Marketing',
  'E-commerce',
  'Media',
  'Telecommunications',
  'Automotive',
  'Energy'
]

// Search Form Component
function SearchForm({ onSearch, loading }: { onSearch: (criteria: SearchCriteria) => void, loading: boolean }) {
  const [personName, setPersonName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [industry, setIndustry] = useState('')
  const [location, setLocation] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch({
      person_name: personName || null,
      company_name: companyName || null,
      job_title: jobTitle || null,
      industry: industry || null,
      location: location || null
    })
  }

  const handleClear = () => {
    setPersonName('')
    setCompanyName('')
    setJobTitle('')
    setIndustry('')
    setLocation('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="personName" className="text-gray-300">
            <User className="inline w-4 h-4 mr-1" />
            Person Name
          </Label>
          <Input
            id="personName"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="e.g., John Smith"
            className="bg-[#2a2f48] border-[#3a4160] text-white placeholder:text-gray-500"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="companyName" className="text-gray-300">
            <Building2 className="inline w-4 h-4 mr-1" />
            Company Name
          </Label>
          <Input
            id="companyName"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g., Acme Corp"
            className="bg-[#2a2f48] border-[#3a4160] text-white placeholder:text-gray-500"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobTitle" className="text-gray-300">
            <Briefcase className="inline w-4 h-4 mr-1" />
            Job Title
          </Label>
          <Input
            id="jobTitle"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="e.g., Marketing Director"
            className="bg-[#2a2f48] border-[#3a4160] text-white placeholder:text-gray-500"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="industry" className="text-gray-300">
            <Building2 className="inline w-4 h-4 mr-1" />
            Industry
          </Label>
          <Select value={industry} onValueChange={setIndustry}>
            <SelectTrigger className="bg-[#2a2f48] border-[#3a4160] text-white">
              <SelectValue placeholder="Select industry" />
            </SelectTrigger>
            <SelectContent className="bg-[#2a2f48] border-[#3a4160]">
              {INDUSTRIES.map((ind) => (
                <SelectItem key={ind} value={ind} className="text-white focus:bg-[#4f8cff] focus:text-white">
                  {ind}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location" className="text-gray-300">
            <MapPin className="inline w-4 h-4 mr-1" />
            Location
          </Label>
          <Input
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., San Francisco"
            className="bg-[#2a2f48] border-[#3a4160] text-white placeholder:text-gray-500"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={loading}
          className="bg-[#4f8cff] hover:bg-[#3a7ae8] text-white font-medium px-6"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Search Leads
            </>
          )}
        </Button>

        <Button
          type="button"
          onClick={handleClear}
          variant="outline"
          disabled={loading}
          className="border-[#3a4160] text-gray-300 hover:bg-[#2a2f48] hover:text-white"
        >
          <X className="w-4 h-4 mr-2" />
          Clear
        </Button>
      </div>
    </form>
  )
}

// Copy Button Component
function CopyButton({ text, label }: { text: string, label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <Button
      onClick={handleCopy}
      variant="ghost"
      size="sm"
      className="h-7 px-2 text-[#4f8cff] hover:text-[#3a7ae8] hover:bg-[#2a2f48]"
    >
      {copied ? (
        <>
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3 h-3 mr-1" />
          {label}
        </>
      )}
    </Button>
  )
}

// Lead Card Component
function LeadCard({ lead, onExpand }: { lead: Lead, onExpand: () => void }) {
  const displayName = lead.name || `${lead.first_name || ''} ${lead.last_name || ''}`.trim() || 'Unknown'

  return (
    <Card className="bg-[#2a2f48] border-[#3a4160] hover:border-[#4f8cff] transition-all duration-200 cursor-pointer group">
      <CardHeader className="pb-3" onClick={onExpand}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-white text-lg mb-1 group-hover:text-[#4f8cff] transition-colors">
              {displayName}
            </CardTitle>
            <CardDescription className="text-gray-400 text-sm">
              {lead.title || 'No title available'}
            </CardDescription>
          </div>
          {lead.linkedin_url && (
            <a
              href={lead.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[#4f8cff] hover:text-[#3a7ae8] transition-colors"
            >
              <LinkedinIcon className="w-5 h-5" />
            </a>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {lead.company && (
          <div className="flex items-center text-sm text-gray-300">
            <Building2 className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
            <span className="truncate">{lead.company}</span>
          </div>
        )}

        {lead.email && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-300 flex-1 min-w-0">
              <Mail className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <span className="truncate">{lead.email}</span>
            </div>
            <CopyButton text={lead.email} label="Copy" />
          </div>
        )}

        {lead.phone && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-300 flex-1 min-w-0">
              <Phone className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <span className="truncate">{lead.phone}</span>
            </div>
            <CopyButton text={lead.phone} label="Copy" />
          </div>
        )}

        {lead.location && (
          <div className="flex items-center text-sm text-gray-300">
            <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
            <span className="truncate">{lead.location}</span>
          </div>
        )}

        <Button
          onClick={onExpand}
          variant="outline"
          size="sm"
          className="w-full mt-2 border-[#3a4160] text-[#4f8cff] hover:bg-[#4f8cff] hover:text-white transition-colors"
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  )
}

// Detail Panel Component
function DetailPanel({ lead, onClose }: { lead: Lead | null, onClose: () => void }) {
  if (!lead) return null

  const displayName = lead.name || `${lead.first_name || ''} ${lead.last_name || ''}`.trim() || 'Unknown'

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="bg-[#1a1f36] border-[#3a4160] w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <CardHeader className="border-b border-[#3a4160]">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-white text-2xl mb-2">
                {displayName}
              </CardTitle>
              <CardDescription className="text-gray-400 text-base">
                {lead.title || 'No title available'}
              </CardDescription>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white hover:bg-[#2a2f48]"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)]">
          <CardContent className="p-6 space-y-6">
            {/* Company Information */}
            {lead.company && (
              <div>
                <h3 className="text-gray-400 text-sm font-medium mb-3">Company Information</h3>
                <div className="space-y-2">
                  <div className="flex items-center text-white">
                    <Building2 className="w-5 h-5 mr-3 text-[#4f8cff]" />
                    <span>{lead.company}</span>
                  </div>
                  {lead.industry && (
                    <div className="flex items-center">
                      <Badge className="bg-[#4f8cff]/20 text-[#4f8cff] border-[#4f8cff]/30">
                        {lead.industry}
                      </Badge>
                    </div>
                  )}
                  {lead.company_size && (
                    <div className="text-gray-400 text-sm">
                      Company Size: {lead.company_size}
                    </div>
                  )}
                </div>
              </div>
            )}

            <Separator className="bg-[#3a4160]" />

            {/* Contact Information */}
            <div>
              <h3 className="text-gray-400 text-sm font-medium mb-3">Contact Information</h3>
              <div className="space-y-3">
                {lead.email && (
                  <div className="flex items-center justify-between bg-[#2a2f48] p-3 rounded-lg">
                    <div className="flex items-center text-white flex-1 min-w-0">
                      <Mail className="w-5 h-5 mr-3 text-[#4f8cff] flex-shrink-0" />
                      <span className="truncate">{lead.email}</span>
                    </div>
                    <CopyButton text={lead.email} label="Copy Email" />
                  </div>
                )}

                {lead.phone && (
                  <div className="flex items-center justify-between bg-[#2a2f48] p-3 rounded-lg">
                    <div className="flex items-center text-white flex-1 min-w-0">
                      <Phone className="w-5 h-5 mr-3 text-[#4f8cff] flex-shrink-0" />
                      <span className="truncate">{lead.phone}</span>
                    </div>
                    <CopyButton text={lead.phone} label="Copy Phone" />
                  </div>
                )}

                {lead.location && (
                  <div className="flex items-center bg-[#2a2f48] p-3 rounded-lg">
                    <MapPin className="w-5 h-5 mr-3 text-[#4f8cff] flex-shrink-0" />
                    <span className="text-white">{lead.location}</span>
                  </div>
                )}

                {lead.linkedin_url && (
                  <div className="flex items-center justify-between bg-[#2a2f48] p-3 rounded-lg">
                    <div className="flex items-center text-white flex-1 min-w-0">
                      <LinkedinIcon className="w-5 h-5 mr-3 text-[#4f8cff] flex-shrink-0" />
                      <span className="truncate">{lead.linkedin_url}</span>
                    </div>
                    <Button
                      onClick={() => window.open(lead.linkedin_url, '_blank')}
                      variant="ghost"
                      size="sm"
                      className="text-[#4f8cff] hover:text-[#3a7ae8] hover:bg-[#1a1f36]"
                    >
                      Visit Profile
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {lead.seniority && (
              <>
                <Separator className="bg-[#3a4160]" />
                <div>
                  <h3 className="text-gray-400 text-sm font-medium mb-3">Professional Level</h3>
                  <Badge className="bg-[#4f8cff]/20 text-[#4f8cff] border-[#4f8cff]/30 text-sm">
                    {lead.seniority}
                  </Badge>
                </div>
              </>
            )}
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  )
}

// Results Section Component
function ResultsSection({ response, onSelectLead }: { response: AgentResponse | null, onSelectLead: (lead: Lead) => void }) {
  if (!response) {
    return (
      <div className="text-center py-20">
        <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl text-gray-400 mb-2">Start Your Lead Search</h3>
        <p className="text-gray-500">Enter search criteria above to find leads</p>
      </div>
    )
  }

  if (response.status === 'error') {
    return (
      <div className="text-center py-20">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-xl text-red-400 mb-2">Search Error</h3>
        <p className="text-gray-400">{response.message || 'Unable to complete search. Please try again.'}</p>
      </div>
    )
  }

  const { leads, total_results } = response.result

  if (total_results === 0 || leads.length === 0) {
    return (
      <div className="text-center py-20">
        <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl text-gray-400 mb-2">No Leads Found</h3>
        <p className="text-gray-500">Try adjusting your search criteria</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results Counter */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">
            {total_results} {total_results === 1 ? 'Lead' : 'Leads'} Found
          </h2>
          <Badge className="bg-[#4f8cff]/20 text-[#4f8cff] border-[#4f8cff]/30">
            {total_results} results
          </Badge>
        </div>
      </div>

      {/* Lead Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {leads.map((lead, index) => (
          <LeadCard
            key={lead.id || index}
            lead={lead}
            onExpand={() => onSelectLead(lead)}
          />
        ))}
      </div>
    </div>
  )
}

// Main Page Component
export default function Home() {
  const [response, setResponse] = useState<AgentResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

  const handleSearch = async (criteria: SearchCriteria) => {
    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      // Build search message
      const searchParts = []
      if (criteria.person_name) searchParts.push(`person: ${criteria.person_name}`)
      if (criteria.company_name) searchParts.push(`company: ${criteria.company_name}`)
      if (criteria.job_title) searchParts.push(`title: ${criteria.job_title}`)
      if (criteria.industry) searchParts.push(`industry: ${criteria.industry}`)
      if (criteria.location) searchParts.push(`location: ${criteria.location}`)

      const message = searchParts.length > 0
        ? `Search for leads with: ${searchParts.join(', ')}`
        : 'Search for leads'

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response) {
        setResponse(result.response as AgentResponse)
      } else {
        setError(result.error || 'Failed to search leads')
      }
    } catch (err) {
      console.error('Search error:', err)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1a1f36]">
      {/* Header */}
      <header className="bg-[#1a1f36] border-b border-[#3a4160] sticky top-0 z-40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#4f8cff] rounded-lg flex items-center justify-center">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Apollo Lead Search</h1>
              <p className="text-gray-400 text-sm">Find and connect with your ideal prospects</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <Card className="bg-[#2a2f48] border-[#3a4160] mb-8">
          <CardHeader>
            <CardTitle className="text-white text-xl">Search Criteria</CardTitle>
            <CardDescription className="text-gray-400">
              All fields are optional. Enter any combination to find leads.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SearchForm onSearch={handleSearch} loading={loading} />
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-8">
            <div className="flex items-center gap-3">
              <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Results Section */}
        <ResultsSection response={response} onSelectLead={setSelectedLead} />
      </main>

      {/* Detail Panel */}
      {selectedLead && (
        <DetailPanel lead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}
    </div>
  )
}
