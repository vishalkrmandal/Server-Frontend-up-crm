import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import PersonalInfoForm from './PersonalInfoForm';
import AccountDetailsForm from './AccountDetailsForm';
import WalletDetailsForm from './WalletDetailsForm';
import axios from 'axios';
import { toast } from 'sonner';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ProfilePage = () => {
    const [profileData, setProfileData] = useState({
        personalInfo: {
            firstname: '',
            lastname: '',
            dateofbirth: '',
            phone: '',
            email: '',
            educationLevel: '',
            otherEducation: '',
            isEmployed: '',
            idDocument: undefined,
            address1Document: undefined,
            address2Document: undefined
        },
        bankDetails: {
            bankName: '',
            accountHolderName: '',
            accountNumber: '',
            ifscSwiftCode: ''
        },
        walletDetails: {
            tetherWalletAddress: '',
            ethWalletAddress: '',
            accountNumber: '',
            trxWalletAddress: ''
        }
    });
    const [loading, setLoading] = useState(true);
    const [kycStatus, setKycStatus] = useState<'unverified' | 'verified' | 'rejected'>('unverified');
    const [kycRejectReason, setKycRejectReason] = useState<string | null>(null);

    // const sessionId = sessionStorage.getItem('sessionId');
    // const sessionToken = sessionStorage.getItem('sessionToken');

    // Fetch profile data when component mounts
    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const token = localStorage.getItem('clientToken');
                const sessionId = sessionStorage.getItem('sessionId');
                const sessionToken = sessionStorage.getItem('sessionToken');

                if (!token) {
                    toast.error("Authentication Error: Please login to view your profile");
                    return;
                }

                const response = await axios.get(`${API_BASE_URL}/api/profile`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId || '',
                        'x-session-token': sessionToken || ''
                    }
                });

                console.log("Profile data response:", response.data);

                if (response.data.success) {
                    const data = response.data.data;

                    // Set KYC status
                    setKycStatus(data.kycStatus || 'unverified');
                    setKycRejectReason(data.kycRejectReason || null);

                    // Merge the fetched data with our state structure
                    setProfileData({
                        personalInfo: {
                            ...data.personalInfo,
                            educationLevel: data.educationLevel || '',
                            otherEducation: data.otherEducation || '',
                            isEmployed: data.isEmployed ? 'yes' : 'no',
                            idDocument: data.idDocument || undefined,
                            address1Document: data.address1Document || undefined,
                            address2Document: data.address2Document || undefined
                        },
                        bankDetails: data.bankDetails || {
                            bankName: '',
                            accountHolderName: '',
                            accountNumber: '',
                            ifscSwiftCode: ''
                        },
                        walletDetails: data.walletDetails || {
                            tetherWalletAddress: '',
                            ethWalletAddress: '',
                            accountNumber: '',
                            trxWalletAddress: ''
                        }
                    });
                }
            } catch (error) {
                toast.error("Failed to fetch profile data");
                console.error("Error fetching profile data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
    }, [toast]);

    const getKycStatusBadge = () => {
        switch (kycStatus) {
            case 'verified':
                return (
                    <Badge className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-1 px-3 py-1">
                        <ShieldCheck size={16} />
                        KYC Verified
                    </Badge>
                );
            case 'rejected':
                return (
                    <Badge className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 px-3 py-1">
                        <ShieldX size={16} />
                        KYC Rejected
                    </Badge>
                );
            case 'unverified':
            default:
                return (
                    <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white flex items-center gap-1 px-3 py-1">
                        <ShieldAlert size={16} />
                        KYC Pending
                    </Badge>
                );
        }
    };

    return (
        <div className="container mx-auto px-2 py-2">
            {/* Header with KYC Status */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">My Profile</h1>
                <div className="flex flex-col items-end gap-2">
                    {getKycStatusBadge()}
                    {kycStatus === 'rejected' && kycRejectReason && (
                        <p className="text-xs text-red-600 dark:text-red-400 max-w-xs text-right">
                            Reason: {kycRejectReason}
                        </p>
                    )}
                    {kycStatus === 'unverified' && (
                        <p className="text-xs text-muted-foreground max-w-xs text-right">
                            Please complete your profile for verification
                        </p>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : (
                <Tabs defaultValue="personal">
                    <TabsList className="grid w-full grid-cols-2 mb-8">
                        <TabsTrigger value="personal" className="data-[state=active]:bg-card">Personal Info</TabsTrigger>
                        {/* <TabsTrigger value="account" className="data-[state=active]:bg-card">Account Details</TabsTrigger> */}
                        <TabsTrigger value="wallet" className="data-[state=active]:bg-card">Wallet Details</TabsTrigger>
                    </TabsList>

                    <TabsContent value="personal">
                        <PersonalInfoForm
                            initialData={profileData.personalInfo}
                            setProfileData={setProfileData}
                        />
                    </TabsContent>

                    <TabsContent value="account">
                        <AccountDetailsForm
                            initialData={profileData.bankDetails}
                            setProfileData={setProfileData}
                        />
                    </TabsContent>

                    <TabsContent value="wallet">
                        <WalletDetailsForm
                            initialData={profileData.walletDetails}
                            setProfileData={setProfileData}
                        />
                    </TabsContent>
                </Tabs>
            )}
        </div>
    );
};

export default ProfilePage;