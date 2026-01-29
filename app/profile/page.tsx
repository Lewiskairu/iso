"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ButtonWithLoader } from "@/components/ui/button-with-loader"
import { useSession } from "next-auth/react"
import Image from "next/image"
import { ArrowLeft, Upload, User, Mail, Building2, Phone, CheckCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function ProfilePage() {
    const router = useRouter()
    const { data: session, update } = useSession()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const { data, error: swrError, isLoading: loadingData, mutate } = useSWR("/api/user/profile", fetcher)

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        companyName: "",
        contactPhone: "",
        currentLogo: "",
    })

    useEffect(() => {
        if (data) {
            setFormData({
                name: data?.user?.name || "",
                email: data?.user?.email || "",
                companyName: data?.company?.name || "",
                contactPhone: data?.company?.phone || "",
                currentLogo: data?.company?.logo || "",
            })
        }
    }, [data])

    const [logoFile, setLogoFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setLogoFile(file)
            setPreviewUrl(URL.createObjectURL(file))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")
        setSuccess("")

        try {
            const data = new FormData()
            data.append("name", formData.name)
            data.append("email", formData.email)
            data.append("companyName", formData.companyName)
            data.append("contactPhone", formData.contactPhone)
            if (logoFile) data.append("logo", logoFile)

            const res = await fetch("/api/user/profile", {
                method: "PUT",
                body: data
            })

            if (res.ok) {
                const json = await res.json()
                setSuccess("Profile updated successfully!")

                // Trigger SWR revalidation
                mutate()

                // Update session with new data including image
                await update({
                    name: formData.name,
                    email: formData.email,
                    image: json.companyLogo || formData.currentLogo,
                    companyName: formData.companyName
                })
                setTimeout(() => {
                    router.push('/dashboard')
                }, 1500)
            } else {
                const json = await res.json()
                setError(json.error || "Failed to update profile")
            }
        } catch (err) {
            setError("An error occurred updating profile")
        } finally {
            setLoading(false)
        }
    }

    if (loadingData) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="text-gray-600 dark:text-gray-400">Loading profile...</span>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5" />
                        <span>Back</span>
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your personal and company information</p>
                </div>

                {/* Alert Messages */}
                {error && (
                    <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Logo Upload Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Company Logo</h2>
                        <div className="flex flex-col sm:flex-row items-center gap-8">
                            <div className="relative h-32 w-32 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-sm">
                                {previewUrl || formData.currentLogo ? (
                                    <Image
                                        src={previewUrl || formData.currentLogo}
                                        alt="Company Logo"
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <Building2 className="h-12 w-12 text-gray-400" />
                                )}
                            </div>
                            <div className="flex-1 text-center sm:text-left">
                                <Label
                                    htmlFor="logo-upload"
                                    className="cursor-pointer inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-base font-medium transition-colors shadow-sm"
                                >
                                    <Upload className="h-5 w-5" />
                                    {logoFile ? "Change Logo" : "Upload Logo"}
                                </Label>
                                <Input
                                    id="logo-upload"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                                    PNG, JPG or GIF (max. 2MB)
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Personal Information</h2>

                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="prof-name" className="flex items-center gap-2 text-sm font-medium">
                                    <User className="h-4 w-4 text-gray-500" />
                                    Full Name
                                </Label>
                                <Input
                                    id="prof-name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="h-12 text-base"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="prof-email" className="flex items-center gap-2 text-sm font-medium">
                                    <Mail className="h-4 w-4 text-gray-500" />
                                    Email Address
                                </Label>
                                <Input
                                    id="prof-email"
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="h-12 text-base"
                                    placeholder="john@example.com"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Company Information */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Company Information</h2>

                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="prof-companyName" className="flex items-center gap-2 text-sm font-medium">
                                    <Building2 className="h-4 w-4 text-gray-500" />
                                    Company Name
                                </Label>
                                <Input
                                    id="prof-companyName"
                                    value={formData.companyName}
                                    onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                                    required
                                    className="h-12 text-base"
                                    placeholder="Acme Corporation"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="prof-contactPhone" className="flex items-center gap-2 text-sm font-medium">
                                    <Phone className="h-4 w-4 text-gray-500" />
                                    Phone Number
                                </Label>
                                <Input
                                    id="prof-contactPhone"
                                    type="tel"
                                    value={formData.contactPhone}
                                    onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                                    className="h-12 text-base"
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col-reverse sm:flex-row gap-4 sticky bottom-0 bg-gray-50 dark:bg-gray-900 py-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:bg-transparent sm:dark:bg-transparent">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.back()}
                            className="w-full sm:w-auto sm:flex-1 h-12 text-base"
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <ButtonWithLoader
                            type="submit"
                            loading={loading}
                            className="w-full sm:w-auto sm:flex-1 h-12 text-base bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            Save Changes
                        </ButtonWithLoader>
                    </div>
                </form>
            </div>
        </div>
    )
}
