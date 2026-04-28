"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FileCheck,
  History,
  ChevronDown,
  ChevronUp,
  Calendar,
  User,
  RefreshCw,
  FileText,
  Download,
  Eye,
  Archive,
  AlertCircle,
  ArrowLeft,
  Loader2,
  ExternalLink,
  Link
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/dnc/DashboardLayout";
import { toast } from "react-toastify";
import { complianceService } from "@/services/complianceService";

// Helper function to compare version numbers
const compareVersions = (a: string, b: string): number => {
  const normalizeVersion = (v: string) => {
    // Remove 'v' prefix if present and split by dots
    const cleanVersion = v.replace(/^v/i, '');
    const parts = cleanVersion.split('.').map(part => {
      const num = parseInt(part, 10);
      return isNaN(num) ? 0 : num;
    });

    // Pad with zeros to ensure consistent comparison
    while (parts.length < 3) parts.push(0);
    return parts.slice(0, 3); // Only consider major.minor.patch
  };

  const aParts = normalizeVersion(a);
  const bParts = normalizeVersion(b);

  for (let i = 0; i < 3; i++) {
    if (aParts[i] !== bParts[i]) {
      return bParts[i] - aParts[i]; // Descending order (newer versions first)
    }
  }

  return 0;
};

import { ComplianceTerm, ComplianceVersion } from "@/store/actions/complianceActions";
import { AdminSidebar } from "@/components/admin-sidebar";
import { PageLoader } from "@/components/ui/page-loader";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function ComplianceDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;
  const [compliance, setCompliance] = useState<ComplianceTerm | any>(null);
  const [versions, setVersions] = useState<ComplianceVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [expandedVersions, setExpandedVersions] = useState<Set<string>>(new Set());
  const [isVersionHistoryCollapsed, setIsVersionHistoryCollapsed] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [draggedKeyPointIndex, setDraggedKeyPointIndex] = useState<number | null>(null);
  const [dragOverKeyPointIndex, setDragOverKeyPointIndex] = useState<number | null>(null);

  // Debug: Log initial state
  console.log('Version History collapsed state:', isVersionHistoryCollapsed);

  // Fetch compliance details
  const fetchComplianceDetails = useCallback(async () => {
    try {
      setLoading(true);

      console.log('Fetching compliance details for ID:', id);

      // Use the compliance service to fetch basic compliance data
      const complianceData = await complianceService.getById(id);

      console.log('Compliance data:', complianceData);

      if (complianceData) {
        setCompliance(complianceData);
        console.log('Compliance set successfully');
      } else {
        console.log('No compliance data received from API');
        setCompliance(null);
      }
    } catch (error: any) {
      console.error('Error fetching compliance details:', error);
      toast.error(error.message || 'Failed to fetch compliance details');
      setCompliance(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Fetch version history separately
  const fetchVersionHistory = useCallback(async () => {
    try {
      setVersionsLoading(true);

      console.log('Fetching version history for ID:', id);

      // Use the compliance service to fetch version history
      const response = await complianceService.getVersionHistory(id, { page: 1, limit: 10 });

      console.log('Version history response:', response);

      if (response && response.versions) {
        // Sort versions by version number (descending) or created_at date to show latest first
        const sortedVersions = response.versions.sort((a: any, b: any) => {
          // Try to sort by version number first
          const versionCompare = compareVersions(b.version, a.version);
          if (versionCompare !== 0) return versionCompare;

          // Fallback to date comparison
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

        setVersions(sortedVersions);
        console.log('Versions set and sorted:', sortedVersions);
      } else {
        console.log('No version history data received');
        setVersions([]);
      }
    } catch (error: any) {
      console.error('Error fetching version history:', error);
      toast.error(error.message || 'Failed to fetch version history');
      setVersions([]);
    } finally {
      setVersionsLoading(false);
    }
  }, [id]);

  // Fetch both compliance details and version history
  const fetchAllData = useCallback(async () => {
    await Promise.all([
      fetchComplianceDetails(),
      fetchVersionHistory()
    ]);
  }, [fetchComplianceDetails, fetchVersionHistory]);

  useEffect(() => {
    if (id) {
      fetchAllData();
    }
  }, [id, fetchAllData]);

  // Refresh data when window gains focus (user returns from editing)
  useEffect(() => {
    const handleFocus = () => {
      if (id && !loading) {
        fetchAllData();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [id, fetchAllData, loading]);

  const toggleVersionExpansion = (versionId: string) => {
    const newExpanded = new Set(expandedVersions);
    if (newExpanded.has(versionId)) {
      newExpanded.delete(versionId);
    } else {
      newExpanded.add(versionId);
    }
    setExpandedVersions(newExpanded);
  };

  // Drag and drop handlers for key points (view-only mode)
  const handleKeyPointDragStart = (index: number) => {
    setDraggedKeyPointIndex(index);
  };

  const handleKeyPointDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverKeyPointIndex(index);
  };

  const handleKeyPointDragLeave = () => {
    setDragOverKeyPointIndex(null);
  };

  const handleKeyPointDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();

    if (draggedKeyPointIndex === null || draggedKeyPointIndex === dropIndex) {
      setDraggedKeyPointIndex(null);
      setDragOverKeyPointIndex(null);
      return;
    }

    const newKeyPoints = [...(compliance?.key_points || [])];
    const draggedItem = newKeyPoints[draggedKeyPointIndex];

    // Remove dragged item
    newKeyPoints.splice(draggedKeyPointIndex, 1);

    // Insert at drop position
    newKeyPoints.splice(dropIndex, 0, draggedItem);

    // Update compliance with reordered key points
    setCompliance((prev: any) => prev ? {
      ...prev,
      key_points: newKeyPoints
    } : null);

    setDraggedKeyPointIndex(null);
    setDragOverKeyPointIndex(null);
  };

  if (loading) {
    return (
      <DashboardLayout
        title="Compliance Details"
        subtitle="View compliance information and version history"
        sidebar={<AdminSidebar activeView="compliance" />}
      >
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="xl" message={"Loading Complaince Details"} />
        </div>
      </DashboardLayout>
    );
  }

  if (!compliance) {
    return (
      <DashboardLayout
        title="Compliance Details"
        subtitle="View compliance information and version history"
        sidebar={<AdminSidebar activeView="compliance" />}
      >
        <div className="text-center py-12">
          <p className="text-muted-foreground">Compliance term not found</p>
          <button
            onClick={() => router.back()}
            className="mt-4 text-primary hover:underline"
          >
            Go back
          </button>
        </div>
      </DashboardLayout>
    );
  }
  console.log(compliance.description, 'compliance.description')
  return (
    <DashboardLayout
      title="Compliance Details"
      subtitle="View compliance information and version history"
      sidebar={<AdminSidebar activeView="compliance" />}
    >
      <div className="space-y-6">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Compliance Terms
        </button>

        {/* Compliance Details */}
        <div className="bg-card rounded-xl border shadow-sm">
          <div className="p-6 border-b">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-[#1F56A3] to-[#192B42] rounded-xl flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{compliance.title}</h1>
                <p className="text-sm text-muted-foreground uppercase">{(compliance.compliance_type || '').toUpperCase()}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold uppercase ${compliance.status === "active"
                    ? "bg-[#1F56A3]/10 text-[#1F56A3] dark:bg-[#1F56A3]/30 dark:text-[#1F56A3]"
                    : "bg-[#7A7B7B]/10 text-[#7A7B7B] dark:bg-[#7A7B7B]/30 dark:text-[#7A7B7B]"
                  }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${compliance.status === "active" ? "bg-[#1F56A3]" : "bg-[#7A7B7B]"
                  }`}></div>
                {(compliance.status || '').toUpperCase()}
              </span>

              {/* <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                Effective: {new Date(compliance.effective_date).toLocaleDateString()}
              </div> */}
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-[#1F56A3] mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Description
              </h3>
              <div
                className="prose prose-sm max-w-none dark:prose-invert text-[#444444]"
                dangerouslySetInnerHTML={{ __html: compliance.description }}
              />
            </div>

            {/* Key Points */}
            {compliance.key_points && compliance.key_points.length > 0 && (
              <div className="bg-gradient-to-br from-[#1F56A3]/10 to-[#192B42]/10 border border-[#1F56A3]/30 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-[#1F56A3] mb-4 flex items-center gap-2">
                  <FileCheck className="w-5 h-5" />
                  Key Points
                </h3>
                <div className="space-y-3">
                  {compliance.key_points.map((point: any, index: any) => (
                    <div
                      key={index}
                      className={`flex items-start gap-3 p-3 bg-white/50 rounded-lg border cursor-move transition-all ${dragOverKeyPointIndex === index
                          ? 'border-[#1F56A3] bg-[#1F56A3]/5'
                          : 'border-[#1F56A3]/20'
                        }`}
                    // draggable
                    // onDragStart={() => handleKeyPointDragStart(index)}
                    // onDragOver={(e) => handleKeyPointDragOver(e, index)}
                    // onDragLeave={handleKeyPointDragLeave}
                    // onDrop={(e) => handleKeyPointDrop(e, index)}
                    >
                      <div className="w-6 h-6 bg-[#1F56A3]/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-semibold text-[#1F56A3]">{index + 1}</span>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {compliance.reference_url && (
              <div className="bg-gradient-to-br from-white to-[#F8FAFC] border border-[#1F56A3]/20 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-[#1F56A3] mb-4 flex items-center gap-2">
                  <Link className="w-5 h-5" />
                  Reference
                </h3>
                <a
                  href={compliance.reference_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#1F56A3] hover:text-[#192B42] hover:underline text-sm font-medium transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  {compliance.reference_url}
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{new Date(compliance.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Updated</p>
                <p className="font-medium">{new Date(compliance.updated_at).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Version History Timeline */}
        <div className="bg-card rounded-xl border shadow-sm">
          <div
            className="p-6 border-b cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => {
              console.log('Toggle version history, current state:', isVersionHistoryCollapsed);
              setIsVersionHistoryCollapsed(!isVersionHistoryCollapsed);
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <History className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-xl font-semibold text-foreground">Version History Timeline</h2>
                {versions.length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    ({versions.length} {versions.length === 1 ? 'version' : 'versions'})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsRefreshing(true);
                    fetchAllData().finally(() => setIsRefreshing(false));
                  }}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                  title="Refresh version history"
                >
                  <RefreshCw className={`w-5 h-5 text-muted-foreground ${isRefreshing ? 'animate-spin' : ''}`} />
                </button>
                {isVersionHistoryCollapsed ? (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>

          {!isVersionHistoryCollapsed && (
            <div className="p-6">
              {versions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <History className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No Version History</h3>
                  <p className="text-muted-foreground mb-4">
                    This compliance term doesn't have any version history yet.
                    Versions will appear here when updates are made.
                  </p>
                  <div className="text-sm text-muted-foreground">
                    <p>Current Version: {compliance.version.replace(/^v/i, '')}</p>
                    <p>Status: <span className="capitalize">{compliance.status}</span></p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border"></div>

                  {/* Timeline items */}
                  <div className="space-y-8">
                    {versions.map((version, index) => {
                      // Check if this is the current/active version
                      const isCurrentVersion = version.status === "active" ||
                        (version.status === "Active" &&
                          !versions.some(v => (v.status === "active" || v.status === "Active") && v.id !== version.id));

                      return (
                        <div key={version.id} className="relative flex gap-6">
                          {/* Timeline dot */}
                          <div className="relative flex-shrink-0">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${isCurrentVersion
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-background border-border text-muted-foreground"
                              }`}>
                              <FileCheck className="w-5 h-5" />
                            </div>
                            {isCurrentVersion && (
                              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                                <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full font-semibold">
                                  Current
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Version content */}
                          <div className="flex-1 min-w-0">
                            <div
                              className="bg-muted/30 rounded-lg border overflow-hidden cursor-pointer hover:bg-muted/40 transition-colors"
                              onClick={() => toggleVersionExpansion(version.id)}
                            >
                              <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                  <div>
                                    <h3 className="text-lg font-semibold text-foreground mb-1">
                                      Version {version.version.replace(/^v/i, '')}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                      Created on {new Date(version.created_at).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold uppercase ${version.status === "active"
                                          ? "bg-[#1F56A3]/10 text-[#1F56A3] dark:bg-[#1F56A3]/30 dark:text-[#1F56A3]"
                                          : "bg-[#7A7B7B]/10 text-[#7A7B7B] dark:bg-[#7A7B7B]/30 dark:text-[#7A7B7B]"
                                        }`}
                                    >
                                      <div className={`w-1.5 h-1.5 rounded-full ${version.status === "active" ? "bg-[#1F56A3]" : "bg-[#7A7B7B]"
                                        }`}></div>
                                      {(version.status || '').toUpperCase()}
                                    </span>
                                    <ChevronDown
                                      className={`w-5 h-5 text-muted-foreground transition-transform ${expandedVersions.has(version.id) ? 'rotate-180' : ''
                                        }`}
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Expandable content */}
                              {expandedVersions.has(version.id) && (
                                <div className="border-t bg-background/50 p-6">
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="font-medium text-foreground mb-2">Description</h4>
                                      <div
                                        className="prose prose-sm max-w-none dark:prose-invert text-sm bg-background rounded p-3 border"
                                        dangerouslySetInnerHTML={{ __html: version.description || 'No description available' }}
                                      />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                      <div>
                                        <p className="text-muted-foreground mb-1">Effective Date</p>
                                        <p className="font-medium">{new Date(version.effective_date).toLocaleDateString()}</p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground mb-1">Created</p>
                                        <p className="font-medium">{new Date(version.created_at).toLocaleDateString()}</p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground mb-1">Created By</p>
                                        <p className="font-medium">User {version?.created_by}</p>
                                      </div>
                                    </div>

                                    {version.reference_url && (
                                      <div>
                                        <p className="text-muted-foreground mb-1">Reference</p>
                                        <a
                                          href={version.reference_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                                        >
                                          <ExternalLink className="w-4 h-4" />
                                          View Reference
                                        </a>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
