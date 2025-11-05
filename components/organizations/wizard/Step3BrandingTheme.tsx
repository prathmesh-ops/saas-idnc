"use client";

import { useState, useEffect } from "react";
import { WizardFormData } from "@/lib/types/organization";
import { ImageUpload } from "@/components/organizations/shared/ImageUpload";
import { Input } from "@/components/ui/input";
import { validateMetaTitle, validateMetaDescription } from "@/lib/utils/validation";
import { X } from "lucide-react";

interface Step3BrandingThemeProps {
  data: WizardFormData["step3"];
  onChange: (data: Partial<WizardFormData["step3"]>) => void;
  errors: Record<string, string>;
  organizationId?: string; // For S3 upload
}

export function Step3BrandingTheme({ data, onChange, errors, organizationId }: Step3BrandingThemeProps) {
  const [accessToken, setAccessToken] = useState<string>("");
  const titleValidation = validateMetaTitle(data.metaTitle);
  const descValidation = validateMetaDescription(data.metaDescription);
  
  // Get access token from localStorage
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      setAccessToken(token);
    }
  }, []);

  const addKeyword = (keyword: string) => {
    if (keyword && data.metaKeywords.length < 10 && !data.metaKeywords.includes(keyword)) {
      onChange({ metaKeywords: [...data.metaKeywords, keyword] });
    }
  };

  const removeKeyword = (keyword: string) => {
    onChange({ metaKeywords: data.metaKeywords.filter((k) => k !== keyword) });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Branding & Theme</h2>
        <p className="text-muted-foreground">
          Customize the visual identity and SEO settings
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Form */}
        <div className="space-y-6">
          {/* Logo Upload */}
          <ImageUpload
            label="Logo"
            accept=".png,.jpg,.jpeg,.svg"
            maxSize={2 * 1024 * 1024} // 2MB
            recommended={{ width: 200, height: 60 }}
            value={data.logo}
            onChange={(logo) => {
              // If logo is a string (S3 URL), store it directly
              // If it's an ImageData object with url, it will be handled in handleSubmit
              onChange({ logo });
            }}
            error={errors.logo}
            required
            // S3 Upload (only if organizationId is provided)
            uploadToS3={!!organizationId && !!accessToken}
            organizationId={organizationId}
            imageType="logos"
            accessToken={accessToken}
            onUploadComplete={(url) => {
              console.log("Logo uploaded to S3:", url);
              // Update form data with S3 URL
              onChange({ logo: url });
            }}
          />

          {/* Favicon Upload */}
          <ImageUpload
            label="Favicon"
            accept=".ico,.png"
            maxSize={500 * 1024} // 500KB
            recommended={{ width: 32, height: 32 }}
            value={data.favicon}
            onChange={(favicon) => {
              // If favicon is a string (S3 URL), store it directly
              // If it's an ImageData object with url, it will be handled in handleSubmit
              onChange({ favicon });
            }}
            error={errors.favicon}
            required
            // S3 Upload (only if organizationId is provided)
            uploadToS3={!!organizationId && !!accessToken}
            organizationId={organizationId}
            imageType="logos"
            accessToken={accessToken}
            onUploadComplete={(url) => {
              console.log("Favicon uploaded to S3:", url);
              // Update form data with S3 URL
              onChange({ favicon: url });
            }}
          />

          {/* Primary Color */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Primary Color <span className="text-destructive">*</span>
            </label>
            <div className="flex gap-3">
              <input
                type="color"
                value={data.primaryColor}
                onChange={(e) => onChange({ primaryColor: e.target.value })}
                className="h-10 w-20 rounded-md border border-input cursor-pointer"
              />
              <Input
                placeholder="#3B82F6"
                value={data.primaryColor}
                onChange={(e) => onChange({ primaryColor: e.target.value })}
                className="flex-1"
              />
            </div>
          </div>

          {/* Secondary Color */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Secondary Color <span className="text-destructive">*</span>
            </label>
            <div className="flex gap-3">
              <input
                type="color"
                value={data.secondaryColor}
                onChange={(e) => onChange({ secondaryColor: e.target.value })}
                className="h-10 w-20 rounded-md border border-input cursor-pointer"
              />
              <Input
                placeholder="#10B981"
                value={data.secondaryColor}
                onChange={(e) => onChange({ secondaryColor: e.target.value })}
                className="flex-1"
              />
            </div>
          </div>

          {/* Meta Title */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Meta Title <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Organization Name - Compliance Portal"
              value={data.metaTitle}
              onChange={(e) => onChange({ metaTitle: e.target.value })}
              className={errors.metaTitle ? "border-destructive" : ""}
            />
            {errors.metaTitle && (
              <p className="text-sm text-destructive">{errors.metaTitle}</p>
            )}
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">10-100 characters, optimal: 50-60</span>
              <span
                className={
                  titleValidation.status === "good"
                    ? "text-success"
                    : titleValidation.status === "warning"
                    ? "text-warning"
                    : "text-destructive"
                }
              >
                {titleValidation.length} chars
              </span>
            </div>
          </div>

          {/* Meta Description */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Meta Description <span className="text-destructive">*</span>
            </label>
            <textarea
              placeholder="Comprehensive compliance management system..."
              value={data.metaDescription}
              onChange={(e) => onChange({ metaDescription: e.target.value })}
              className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.metaDescription && (
              <p className="text-sm text-destructive">{errors.metaDescription}</p>
            )}
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">50-300 characters, optimal: 150-160</span>
              <span
                className={
                  descValidation.status === "good"
                    ? "text-success"
                    : descValidation.status === "warning"
                    ? "text-warning"
                    : "text-destructive"
                }
              >
                {descValidation.length} chars
              </span>
            </div>
          </div>

          {/* Meta Keywords */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Meta Keywords (Optional)
            </label>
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
              {data.metaKeywords.map((keyword) => (
                <span
                  key={keyword}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
                >
                  {keyword}
                  <button
                    onClick={() => removeKeyword(keyword)}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Max 10 keywords. Press Enter to add.
            </p>
          </div>

          {/* OG Image */}
          <ImageUpload
            label="Open Graph Image (Optional)"
            accept=".png,.jpg,.jpeg"
            maxSize={5 * 1024 * 1024} // 5MB
            recommended={{ width: 1200, height: 630 }}
            value={data.ogImage}
            onChange={(ogImage) => onChange({ ogImage })}
          />
        </div>

        {/* Right Column - Live Preview */}
        <div className="space-y-6">
          <div className="sticky top-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Live Preview</h3>

            {/* Portal Header Preview */}
            <div className="rounded-lg border border-border bg-card p-4 mb-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Portal Header</p>
              <div
                className="rounded-md p-4"
                style={{ backgroundColor: data.primaryColor + "20" }}
              >
                {data.logo ? (
                  <img 
                    src={typeof data.logo === 'string' ? data.logo : data.logo.preview} 
                    alt="Logo" 
                    className="h-12 object-contain" 
                  />
                ) : (
                  <div className="h-12 flex items-center text-sm text-muted-foreground">
                    Logo preview
                  </div>
                )}
              </div>
            </div>

            {/* Google Search Preview */}
            <div className="rounded-lg border border-border bg-card p-4 mb-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Google Search Result</p>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">https://example.idnc.app</div>
                <div className="text-lg font-medium" style={{ color: data.primaryColor }}>
                  {data.metaTitle || "Meta Title"}
                </div>
                <div className="text-sm text-muted-foreground line-clamp-2">
                  {data.metaDescription || "Meta description will appear here..."}
                </div>
              </div>
            </div>

            {/* Social Media Card Preview */}
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Social Media Card</p>
              <div className="overflow-hidden rounded-md border border-border">
                {data.ogImage ? (
                  <img
                    src={typeof data.ogImage === 'string' ? data.ogImage : data.ogImage.preview}
                    alt="OG"
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="h-32 flex items-center justify-center bg-muted text-sm text-muted-foreground">
                    OG Image preview
                  </div>
                )}
                <div className="p-3 bg-background">
                  <div className="text-sm font-medium text-foreground line-clamp-1">
                    {data.metaTitle || "Meta Title"}
                  </div>
                  <div className="text-xs text-muted-foreground line-clamp-2">
                    {data.metaDescription || "Meta description"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
