"use client";

import { useState, useEffect } from "react";
import { Organization } from "@/lib/types/organization";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/organizations/shared/ImageUpload";
import { validateMetaTitle, validateMetaDescription } from "@/lib/utils/validation";
import { X, Save, RotateCcw, Download, Upload } from "lucide-react";
import Image from "next/image";

interface TabBrandingSEOProps {
  organization: Organization;
}

export function TabBrandingSEO({ organization }: TabBrandingSEOProps | any) {
  const [formData, setFormData] = useState(organization.branding);
  const [hasChanges, setHasChanges] = useState(false);
  const [accessToken, setAccessToken] = useState<string>("");
  // Get access token from localStorage
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      setAccessToken(token);
    }
  }, []);

  const updateField = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // In production, call API to update organization
    console.log("Saving branding:", formData);
    setHasChanges(false);
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset to defaults?")) {
      setFormData(organization.branding);
      setHasChanges(false);
    }
  };

  const titleValidation = validateMetaTitle(formData.metaTitle);
  const descValidation = validateMetaDescription(formData.metaDescription);

  const addKeyword = (keyword: string) => {
    if (keyword && formData.metaKeywords.length < 10 && !formData.metaKeywords.includes(keyword)) {
      updateField("metaKeywords", [...formData.metaKeywords, keyword]);
    }
  };

  const removeKeyword = (keyword: string) => {
    updateField("metaKeywords", formData.metaKeywords.filter((k: string) => k !== keyword));
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Branding & SEO Settings</h3>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export Theme
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Import Theme
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset to Defaults
          </Button>
          <Button size="sm" onClick={handleSave} disabled={!hasChanges}>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Form */}
        <div className="space-y-6">
          <ImageUpload
            label="Logo"
            accept=".png,.jpg,.jpeg,.svg"
            maxSize={2 * 1024 * 1024}
            recommended={{ width: 200, height: 60 }}
            value={formData.logo || null}
            onChange={(logo) => updateField("logo", logo)}
            required
            // S3 Upload
            uploadToS3={true}
            organizationId={organization.id}
            imageType="logos"
            accessToken={accessToken}
            isEdit={false}
            onUploadComplete={(url) => {
              console.log("Logo uploaded to S3:", url);
              updateField("logoUrl", url);
            }}
          />

          <ImageUpload
            label="Favicon"
            accept=".ico,.png"
            maxSize={500 * 1024}
            recommended={{ width: 32, height: 32 }}
            value={formData.favicon || null}
            onChange={(favicon) => updateField("favicon", favicon)}
            required
            // S3 Upload
            uploadToS3={true}
            organizationId={organization.id}
            imageType="logos"
            accessToken={accessToken}
            isEdit={false}
            onUploadComplete={(url) => {
              console.log("Favicon uploaded to S3:", url);
              updateField("faviconUrl", url);
            }}
          />
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Primary Color</label>
            <div className="flex gap-3">
              <input
                type="color"
                value={formData.primaryColor}
                onChange={(e) => updateField("primaryColor", e.target.value)}
                className="h-10 w-20 rounded-md border border-input cursor-pointer"
              />
              <Input
                value={formData.primaryColor}
                onChange={(e) => updateField("primaryColor", e.target.value)}
                className="flex-1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Secondary Color</label>
            <div className="flex gap-3">
              <input
                type="color"
                value={formData.secondaryColor}
                onChange={(e) => updateField("secondaryColor", e.target.value)}
                className="h-10 w-20 rounded-md border border-input cursor-pointer"
              />
              <Input
                value={formData.secondaryColor}
                onChange={(e) => updateField("secondaryColor", e.target.value)}
                className="flex-1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Meta Title</label>
            <Input
              value={formData.metaTitle}
              onChange={(e) => updateField("metaTitle", e.target.value)}
            />
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">10-100 characters, optimal: 50-60</span>
              <span className={titleValidation.status === "good" ? "text-success" : titleValidation.status === "warning" ? "text-warning" : "text-destructive"}>
                {titleValidation.length} chars
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Meta Description</label>
            <textarea
              value={formData.metaDescription}
              onChange={(e) => updateField("metaDescription", e.target.value)}
              className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">50-300 characters, optimal: 150-160</span>
              <span className={descValidation.status === "good" ? "text-success" : descValidation.status === "warning" ? "text-warning" : "text-destructive"}>
                {descValidation.length} chars
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Meta Keywords</label>
            <Input
              placeholder="Type and press Enter"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addKeyword(e.currentTarget.value.trim());
                  e.currentTarget.value = "";
                }
              }}
            />
            <div className="flex flex-wrap gap-2">
              {formData.metaKeywords.map((keyword: string) => (
                <span key={keyword} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                  {keyword}
                  <button onClick={() => removeKeyword(keyword)} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <ImageUpload
            label="Open Graph Image"
            accept=".png,.jpg,.jpeg"
            maxSize={5 * 1024 * 1024}
            recommended={{ width: 1200, height: 630 }}
            value={formData.ogImage || null}
            imageType="logos"
            isEdit={false}
            onChange={(ogImage) => updateField("ogImage", ogImage)}
          />
        </div>

        {/* Right Column - Live Preview */}
        <div className="sticky top-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Live Preview</h3>
          
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Portal Header</p>
              <div className="rounded-md p-4" style={{ backgroundColor: formData.primaryColor + "20" }}>
                {formData.logo ? (
                  <Image src={formData.logo} alt="Logo" width={48} height={48} className="h-12 object-contain" unoptimized />
                ) : (
                  <div className="h-12 flex items-center text-sm text-muted-foreground">Logo preview</div>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Google Search Result</p>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">{organization.tenant.subdomain}</div>
                <div className="text-lg font-medium" style={{ color: formData.primaryColor }}>
                  {formData.metaTitle}
                </div>
                <div className="text-sm text-muted-foreground line-clamp-2">
                  {formData.metaDescription}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Social Media Card</p>
              <div className="overflow-hidden rounded-md border border-border">
                {formData.ogImage ? (
                  <Image src={formData.ogImage.preview} alt="OG" width={400} height={128} className="h-32 w-full object-cover" unoptimized />
                ) : (
                  <div className="h-32 flex items-center justify-center bg-muted text-sm text-muted-foreground">
                    OG Image preview
                  </div>
                )}
                <div className="p-3 bg-background">
                  <div className="text-sm font-medium text-foreground line-clamp-1">{formData.metaTitle}</div>
                  <div className="text-xs text-muted-foreground line-clamp-2">{formData.metaDescription}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
