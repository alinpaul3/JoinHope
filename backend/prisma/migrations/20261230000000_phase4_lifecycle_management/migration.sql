-- Phase 4: Project Lifecycle Management (strictly additive)

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('ACTIVE', 'RELEASED');

-- CreateEnum
CREATE TYPE "MilestoneStatus" AS ENUM ('UPCOMING', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM (
    'APPLICATION_APPROVED',
    'APPLICATION_REJECTED',
    'PROJECT_ASSIGNED',
    'TEAM_ASSIGNED',
    'TEAM_REASSIGNED',
    'ANNOUNCEMENT_PUBLISHED',
    'PROGRESS_UPDATED',
    'MILESTONE_COMPLETED',
    'PROJECT_COMPLETED',
    'ASSIGNMENT_RELEASED'
);

-- AlterTable: projects
ALTER TABLE "projects"
    ADD COLUMN "progress_percentage" INTEGER NOT NULL DEFAULT 0;

-- AlterTable: project_assignments
ALTER TABLE "project_assignments"
    ADD COLUMN "status" "AssignmentStatus" NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN "released_at" TIMESTAMP(3),
    ADD COLUMN "release_reason" VARCHAR(500);

-- CreateIndex
CREATE INDEX "project_assignments_status_idx" ON "project_assignments"("status");

-- CreateTable: project_milestones
CREATE TABLE "project_milestones" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" VARCHAR(1000),
    "due_date" TIMESTAMP(3),
    "status" "MilestoneStatus" NOT NULL DEFAULT 'UPCOMING',
    "completed_at" TIMESTAMP(3),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_milestones_pkey" PRIMARY KEY ("id")
);

-- CreateTable: project_progress_updates
CREATE TABLE "project_progress_updates" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "progress_percentage" INTEGER NOT NULL,
    "completed_activities" TEXT,
    "ongoing_work" TEXT,
    "challenges" TEXT,
    "update_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_progress_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable: project_announcements
CREATE TABLE "project_announcements" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "content" TEXT NOT NULL,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable: notifications
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "project_id" UUID,
    "application_id" UUID,
    "type" "NotificationType" NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "message" VARCHAR(1000) NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "event_key" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable: volunteer_contributions
CREATE TABLE "volunteer_contributions" (
    "id" UUID NOT NULL,
    "volunteer_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "contribution_date" TIMESTAMP(3) NOT NULL,
    "recorded_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "volunteer_contributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: project_completions
CREATE TABLE "project_completions" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "completion_summary" TEXT NOT NULL,
    "objectives_achieved" TEXT NOT NULL,
    "final_outcomes" TEXT NOT NULL,
    "outstanding_tasks" TEXT,
    "additional_remarks" TEXT,
    "objectives_verified" BOOLEAN NOT NULL DEFAULT true,
    "completion_date" TIMESTAMP(3) NOT NULL,
    "closed_by" UUID NOT NULL,
    "closed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_completions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_milestones_project_id_idx" ON "project_milestones"("project_id");
CREATE INDEX "project_milestones_status_idx" ON "project_milestones"("status");
CREATE INDEX "project_milestones_due_date_idx" ON "project_milestones"("due_date");

CREATE INDEX "project_progress_updates_project_id_idx" ON "project_progress_updates"("project_id");
CREATE INDEX "project_progress_updates_update_date_idx" ON "project_progress_updates"("update_date");

CREATE INDEX "project_announcements_project_id_idx" ON "project_announcements"("project_id");
CREATE INDEX "project_announcements_published_at_idx" ON "project_announcements"("published_at");

CREATE UNIQUE INDEX "notifications_event_key_key" ON "notifications"("event_key");
CREATE INDEX "notifications_user_id_is_read_idx" ON "notifications"("user_id", "is_read");
CREATE INDEX "notifications_created_at_idx" ON "notifications"("created_at");

CREATE INDEX "volunteer_contributions_volunteer_id_idx" ON "volunteer_contributions"("volunteer_id");
CREATE INDEX "volunteer_contributions_project_id_idx" ON "volunteer_contributions"("project_id");
CREATE INDEX "volunteer_contributions_contribution_date_idx" ON "volunteer_contributions"("contribution_date");

CREATE UNIQUE INDEX "project_completions_project_id_key" ON "project_completions"("project_id");
CREATE INDEX "project_completions_closed_by_idx" ON "project_completions"("closed_by");
CREATE INDEX "project_completions_completion_date_idx" ON "project_completions"("completion_date");

-- AddForeignKey
ALTER TABLE "project_milestones" ADD CONSTRAINT "project_milestones_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_milestones" ADD CONSTRAINT "project_milestones_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "project_progress_updates" ADD CONSTRAINT "project_progress_updates_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_progress_updates" ADD CONSTRAINT "project_progress_updates_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "project_announcements" ADD CONSTRAINT "project_announcements_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_announcements" ADD CONSTRAINT "project_announcements_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "volunteer_contributions" ADD CONSTRAINT "volunteer_contributions_volunteer_id_fkey" FOREIGN KEY ("volunteer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "volunteer_contributions" ADD CONSTRAINT "volunteer_contributions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "volunteer_contributions" ADD CONSTRAINT "volunteer_contributions_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "project_completions" ADD CONSTRAINT "project_completions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "project_completions" ADD CONSTRAINT "project_completions_closed_by_fkey" FOREIGN KEY ("closed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
