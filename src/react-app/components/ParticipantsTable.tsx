import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/react-app/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Participant } from '@/react-app/lib/csv-utils';

interface ParticipantsTableProps {
  participants: Participant[];
  title?: string;
  description?: string;
  showOrder?: boolean;
}

export default function ParticipantsTable({ 
  participants, 
  title = "Participants", 
  description,
  showOrder = false 
}: ParticipantsTableProps) {
  if (participants.length === 0) return null;

  const headers = Object.keys(participants[0]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {showOrder && <TableHead className="w-16">#</TableHead>}
              {headers.map((header) => (
                <TableHead key={header} className="capitalize">
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {participants.map((participant, index) => (
              <TableRow key={`${participant.name}-${index}`}>
                {showOrder && (
                  <TableCell className="font-medium">
                    {index + 1}
                  </TableCell>
                )}
                {headers.map((header) => (
                  <TableCell key={header}>
                    {participant[header]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
