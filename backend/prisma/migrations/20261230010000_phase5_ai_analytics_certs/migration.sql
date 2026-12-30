-- Phase 5: FAQ Knowledge Base, Volunteer Feedback & Verifiable Certificates (strictly additive)

-- CreateEnum
CREATE TYPE "CertificateStatus" AS ENUM ('VALID', 'REVOKED');

-- CreateTable: faqs
CREATE TABLE "faqs" (
    "id" UUID NOT NULL,
    "question" VARCHAR(300) NOT NULL,
    "answer" TEXT NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateTable: volunteer_feedback
CREATE TABLE "volunteer_feedback" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "volunteer_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "suggestions" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "volunteer_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable: volunteer_certificates
CREATE TABLE "volunteer_certificates" (
    "id" UUID NOT NULL,
    "certificate_code" VARCHAR(40) NOT NULL,
    "volunteer_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "volunteer_name" VARCHAR(150) NOT NULL,
    "project_title" VARCHAR(150) NOT NULL,
    "contribution_summary" TEXT NOT NULL,
    "project_completion_date" TIMESTAMP(3) NOT NULL,
    "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "issued_by" UUID NOT NULL,
    "signatory_name" VARCHAR(120) NOT NULL,
    "status" "CertificateStatus" NOT NULL DEFAULT 'VALID',
    "revoked_at" TIMESTAMP(3),
    "revoked_by" UUID,
    "revoke_reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "volunteer_certificates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "faqs_category_idx" ON "faqs"("category");
CREATE INDEX "faqs_is_published_idx" ON "faqs"("is_published");

CREATE UNIQUE INDEX "volunteer_feedback_volunteer_id_project_id_key" ON "volunteer_feedback"("volunteer_id", "project_id");
CREATE INDEX "volunteer_feedback_project_id_idx" ON "volunteer_feedback"("project_id");
CREATE INDEX "volunteer_feedback_volunteer_id_idx" ON "volunteer_feedback"("volunteer_id");
CREATE INDEX "volunteer_feedback_rating_idx" ON "volunteer_feedback"("rating");

CREATE UNIQUE INDEX "volunteer_certificates_certificate_code_key" ON "volunteer_certificates"("certificate_code");
CREATE UNIQUE INDEX "volunteer_certificates_volunteer_id_project_id_key" ON "volunteer_certificates"("volunteer_id", "project_id");
CREATE INDEX "volunteer_certificates_certificate_code_idx" ON "volunteer_certificates"("certificate_code");
CREATE INDEX "volunteer_certificates_volunteer_id_idx" ON "volunteer_certificates"("volunteer_id");
CREATE INDEX "volunteer_certificates_project_id_idx" ON "volunteer_certificates"("project_id");
CREATE INDEX "volunteer_certificates_status_idx" ON "volunteer_certificates"("status");

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "volunteer_feedback" ADD CONSTRAINT "volunteer_feedback_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "volunteer_feedback" ADD CONSTRAINT "volunteer_feedback_volunteer_id_fkey" FOREIGN KEY ("volunteer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "volunteer_certificates" ADD CONSTRAINT "volunteer_certificates_volunteer_id_fkey" FOREIGN KEY ("volunteer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "volunteer_certificates" ADD CONSTRAINT "volunteer_certificates_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "volunteer_certificates" ADD CONSTRAINT "volunteer_certificates_issued_by_fkey" FOREIGN KEY ("issued_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "volunteer_certificates" ADD CONSTRAINT "volunteer_certificates_revoked_by_fkey" FOREIGN KEY ("revoked_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
