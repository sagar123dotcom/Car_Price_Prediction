#include<iostream>
#include<fstream>
#include<vector>
#include<string>
#include<limits>
using namespace std;

fstream sfile;
fstream rfile;
class student{
public:
    double total_marks;
    int total_subjects;
    string name,branch,batch,regno,dob,section,year;
    vector<string> subjects;
    vector<double> marks;
    char save;
    student(){
        sfile.open("Student_details.docx",ios::app);
        cin.ignore(numeric_limits<streamsize>::max(), '\n');
    }
    void enterdetails(){
        cout<<"Enter student NAME : "<<endl;
        getline(cin,name);
        cout<<"Enter student Regestration number : "<<endl;
        getline(cin,regno);
        cout<<"Enter student  Date Of Birth: "<<endl;
        getline(cin,dob);
        cout<<"Enter student CURRENT YEAR OF STUDY: "<<endl;
        getline(cin,year);
        cout<<"Enter student BATCH(YYYY-YYYY) : "<<endl;
        getline(cin,batch);
        cout<<"Enter student SECTION : "<<endl;
        getline(cin,section);
        cout<<"Enter student branch : "<<endl;
        getline(cin,branch);
        cout<<"Enter to Save(Y/N): "<<endl;
        cin>>save;      
        if(save=='Y'){
            sfile<<"\nNAME: "<<name<<endl;
            sfile<<"Regestration number: "<<regno<<endl;
            sfile<<"Date Of Birth: "<<dob<<endl;
            sfile<<"CURRENT YEAR OF STUDY: "<<year<<endl;
            sfile<<"BATCH: "<<batch<<endl;
            sfile<<"SECTION: "<<section<<endl;
            sfile<<"subjects and marks respectively"<<endl;
            try{
                if(!subjects.empty()){
                    for (size_t i = 0; i < subjects.size(); ++i) {
                        sfile<<subjects[i] << " : " <<marks[i] << endl;
                    }
                }    
                else{
                    throw "No subject information now:";
                }
            }
            catch(const char* msg){
                sfile<<msg;
            }
            sfile.close();
            cout<<"save success";
        }
        else if(save=='N'){
            cout<<"Thanks info not saved in file"<<endl;
        }
        else{
            cout<< "Please enter Y or N in capital:\n";
        }
    }
    void showdetails(student&sobj){
        cout<<"NAME: "<<sobj.name<<endl;
        cout<<"Regestration number: "<<sobj.regno<<endl;
        cout<<"Date Of Birth: "<<sobj.dob<<endl;
        cout<<"CURRENT YEAR OF STUDY: "<<sobj.year<<endl;
        cout<<"BATCH: "<<sobj.batch<<endl;
        cout<<"SECTION: "<<sobj.section<<endl;
        cout<<"subjects and marks respectively"<<endl;
        try{
            if(!subjects.empty()){
                for (size_t i = 0; i < subjects.size(); ++i) {
                    cout<<subjects[i] << " : " <<marks[i] << endl;
                }
            }    
            else{
                throw "No subject information now:";
            }
        }
        catch(const char* msg){
            cout<<msg<<endl;
        }
        string str;
        sfile.open("Student_details.txt",ios::in);
        sfile>>str;
        while(getline(sfile,str)){
            if(!sfile.eof())
                cout<<str<<endl;
            else{
                sfile.close();
            }    
        }
    }
void result(student&sobj){
    rfile.open("student_scorecard.docx",ios::app);
    cout<<"Please enter passing marks:"<<endl;
    double p;
    cin>>p;
    cout<<"Please enter maximum marks :"<<endl;
    double em;
    cin>>em;
    cout<<"Enter name of examination :"<<endl;
    static string noe;
    cin>>noe;
    rfile<<"\n                "<<noe<<endl;;
    rfile<<"This result is for "<<sobj.name<<" with regestration number "<<sobj.regno<<endl;
    rfile<<"Passing marks is :"<<p<<endl;
    if (marks.empty()) {
        cout << "No marks available to calculate result." << endl;
        rfile<< "No marks available to calculate result." << endl;
        return;
    }
    total_marks = 0;
    total_subjects = marks.size();
    for (double m : marks) {
        total_marks += m;
    }

    double average = total_marks / total_subjects;
    double percentage = (total_marks / (total_subjects * em)) * 100;
    cout << "Total Marks: " << total_marks << endl;
    cout << "Average Marks: " << average << endl;
    cout << "Percentage: " << percentage << "%" << endl;
    rfile << "Total Marks: " << total_marks << endl;
    rfile << "Average Marks: " << average << endl;
    rfile << "Percentage: " << percentage << "%" << endl;

    bool pass = true;
    for (double m : marks) {
        if (m < p) {
            pass = false;
            break;
        }
    }

    if (pass) {
        cout << "Result: PASS" << endl;
        rfile << "Result: PASS" << endl;
        rfile.close();
    } else {
        cout << "Result: FAIL" << endl;
        rfile << "Result: FAIL" << endl;
        rfile.close();
    }
}
};
class faculty{
    string fname;
    int fnum;
public:
    faculty(){
        fnum=1;
    }
    friend void insert(faculty&tobj){
        cout<<"enter faculty name :"<<endl;
        cin>>tobj.fname;
        cout<<"enter faculty registration number :"<<endl;
        cin>>tobj.fname;
    }
};

class score:public student{
public:
    int k=0;
    void displayMarks(student&sobj) {
        while(1){
            char c;
            cout<<"1. Dislay subjects and marks \n2. Exit"<<endl;
            cin >> c;
            switch(c){
                case '1':
                    cout<<"subjects and marks respectively"<<endl;
                    for (size_t i = 0; i < sobj.subjects.size(); ++i) {
                        cout << sobj.subjects[i] << " : " << sobj.marks[i] << endl;
                    }
                    break;
                case '2':
                    return;
            }       
        }
    }

    void enterMarks(faculty&fobj,student&sobj) {
        
        static string s;
        static double m;
        // cout<<"Great to see you professor "<<fobj.name<<endl;
        while(1){
            char c;
            cout<<"\n1. Enter subjects and marks \n2. Exit\n3. Save subjects and marks entry"<<endl;
            cin >> c;
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            switch(c){  
                case '1':
                    cout<<"enter subject and marks respectively"<<endl;
                    cout<<"subject "<<k+1<<":";
                    getline(cin,s);
                    cout<<"marks of subject "<<k+1<<":";
                    cin >> m;
                    sobj.subjects.push_back(s);
                    sobj.marks.push_back(m);
             
                    k++;
                    break;
                case '2':
                    return;
                case '3':
                        for (int i = 0; i < subjects.size(); ++i) {
                        sfile<<subjects[i] << " : " <<marks[i] << endl;
                        cout<<"save success \n";
                    }
                    break;     
                default:
                    cout<<"enter valid choice";
            }
        }
    }
};

int main(){
    cout << "\n\n                 Welcome to Student Result Management System\n";
    faculty f;
    score obj;
    vector<student> stud;
    char c;

    while (true) {
        cout << "Enter your choice:\n1. Enter details of new student\n2. Enter marks of student (RECENT)\n3. Exit\n4. Make Result of recent student\n5. Details of last entry\n6.Names of all student entered"<<endl;
        cin >> c;

        switch (c) {
            case '1': {
                student si;
                si.enterdetails();
                stud.push_back(si);
                obj.enterMarks(f, stud.back());
                break;
            }
            case '2': {
                if (stud.empty()) {
                    cout << "No student data available.\n";
                } else {
                    obj.enterMarks(f, stud.back());
                }
                break;
            }
            case '3': {
                cout << "Exiting...\n";
                return 0;
            }
            case '4':
                    cout<<"result is in file named student_scorecard.docx"<<endl;
                    stud.back().result(stud.back());
                    break;
            case '5':cout<<"Details of last entry.... "<<endl;
                        stud.back().showdetails(stud.back());
                        break;
            case '6':cout<<"Here the names of all students :"<<endl;
                        for (student i:stud){
                            cout<<i.name<<endl;
                        }
                        break;

            default:
                cout << "Invalid choice. Try again.\n";
        }
    }
    return 0;
}










