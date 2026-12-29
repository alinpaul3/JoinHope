-- Phase 3: Volunteer matching preferences + Project teams & assignments (strictly additive)

-- AlterTable
ALTER TABLE "volunteer_profiles"
    ADD COLUMN "preferred_location" VARCHAR(150),
    ADD COLUMN "preferred_participation_type" "ParticipationType",
    ADD COLUMN "relevant_experience" VARCHAR(2000);

-- CreateTable
CREATE TABLE "project_teams" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_assignments" (
    "id" UUID NOT NULL,
    "volunteer_id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "team_id" UUID,
    "assigned_by" UUID,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "project_teams_project_id_name_key" ON "project_teams"("project_id", "name");

-- CreateIndex
CREATE INDEX "project_teams_project_id_idx" ON "project_teams"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_assignments_volunteer_id_project_id_key" ON "project_assignments"("volunteer_id", "project_id");

-- CreateIndex
CREATE INDEX "project_assignments_volunteer_id_idx" ON "project_assignments"("volunteer_id");

-- CreateIndex
CREATE INDEX "project_assignments_project_id_idx" ON "project_assignments"("project_id");

-- CreateIndex
CREATE INDEX "project_assignments_team_id_idx" ON "project_assignments"("team_id");

-- CreateIndex
CREATE INDEX "project_assignments_assigned_by_idx" ON "project_assignments"("assigned_by");

-- AddForeignKey
ALTER TABLE "project_teams" ADD CONSTRAINT "project_teams_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_assignments" ADD CONSTRAINT "project_assignments_volunteer_id_fkey" FOREIGN KEY ("volunteer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_assignments" ADD CONSTRAINT "project_assignments_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_assignments" ADD CONSTRAINT "project_assignments_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "project_teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_assignments" ADD CONSTRAINT "project_assignments_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
